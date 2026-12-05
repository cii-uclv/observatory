import type { ZodError } from "zod";

import {
	conflictError,
	type DataErrorFields,
	forbiddenError,
	notFoundError,
	paginate,
	type Paginated,
	validationError,
} from "@/lib/data";
import {
	appendAuditLog,
	getMockDb,
	getMockErrorScenario,
	type MockDatabase,
	mockEvents,
	mutateMockDb,
	nextMockId,
	type Permiso,
	type Rol,
	type RolCodigo,
	simulateLatency,
	throwMockScenario,
	type UsuarioDemo,
	type UsuarioRol,
} from "@/lib/mock";

import {
	assignRoleSchema,
	createPermissionSchema,
	createRoleSchema,
	revokeRoleSchema,
	updateRoleSchema,
} from "../schemas/roles-admin";
import type {
	AssignRolePayload,
	CreatePermissionPayload,
	CreateRolePayload,
	PermissionFilters,
	PermissionListItem,
	RevokeRolePayload,
	RoleDetail,
	RoleFilters,
	RoleListItem,
	RolesAdminActor,
	RolesAdminRepository,
	UpdateRolePayload,
	UsuarioRolDetalle,
} from "../types";

const CANONICAL_ROLE_CODES = new Set<RolCodigo>([
	"ADM-S",
	"DIR-E",
	"ANA-S",
	"GES-I",
	"ESP-T",
	"COM-C",
	"INV-E",
	"USR-P",
	"SIS-O",
]);

function isCanonicalRoleCode(code: string): code is RolCodigo {
	return CANONICAL_ROLE_CODES.has(code as RolCodigo);
}

function zodErrorToFields(error: ZodError): DataErrorFields {
	const fields: DataErrorFields = {};
	for (const issue of error.issues) {
		const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
		fields[key] = [...(fields[key] ?? []), issue.message];
	}
	return fields;
}

function assertCanRead(actor: RolesAdminActor): void {
	if (actor.rol_efectivo !== "ADM-S" && actor.rol_efectivo !== "SIS-O") {
		throw forbiddenError(
			"No tienes permisos para consultar la administración de roles y permisos."
		);
	}
}

function assertCanWrite(actor: RolesAdminActor): void {
	if (actor.is_read_only || actor.rol_efectivo === "SIS-O") {
		throw forbiddenError("El rol de simulación SIS-O opera en modo solo lectura.");
	}
	if (actor.rol_efectivo !== "ADM-S") {
		throw forbiddenError("Solo el Administrador del Sistema puede modificar roles y permisos.");
	}
}

function normalizeSearchText(value: string): string {
	return value
		.trim()
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "");
}

function formatUserFullName(usuario: UsuarioDemo | undefined): string {
	if (!usuario) {
		return "Usuario desconocido";
	}
	const full = `${usuario.nombres} ${usuario.apellidos}`.trim();
	return full || usuario.nombre_usuario;
}

function buildRoleListItem(db: MockDatabase, rol: Rol): RoleListItem {
	const usuariosActivos = db.usuario_roles.filter(
		(assignment) => assignment.rol_codigo === rol.codigo && assignment.activo
	).length;
	const totalPermisos = db.rol_permisos.filter((entry) => entry.rol === rol.codigo).length;

	return {
		...rol,
		usuarios_activos: usuariosActivos,
		total_permisos: totalPermisos,
	};
}

function buildAssignmentDetail(db: MockDatabase, assignment: UsuarioRol): UsuarioRolDetalle {
	const usuario = db.usuarios.find((item) => item.usuario_id === assignment.usuario_id);
	const asignadoPor = assignment.asignado_por_id
		? db.usuarios.find((item) => item.usuario_id === assignment.asignado_por_id)
		: undefined;
	const revocadoPor = assignment.revocado_por_id
		? db.usuarios.find((item) => item.usuario_id === assignment.revocado_por_id)
		: undefined;

	return {
		...assignment,
		usuario_nombre: formatUserFullName(usuario),
		nombre_usuario: usuario?.nombre_usuario ?? `usuario-${assignment.usuario_id}`,
		correo_electronico: usuario?.correo_electronico ?? "",
		asignado_por_nombre: asignadoPor ? formatUserFullName(asignadoPor) : null,
		revocado_por_nombre: revocadoPor ? formatUserFullName(revocadoPor) : null,
	};
}

function buildRoleDetail(db: MockDatabase, rol: Rol): RoleDetail {
	const listItem = buildRoleListItem(db, rol);
	const permisosCodigos = db.rol_permisos
		.filter((entry) => entry.rol === rol.codigo)
		.map((entry) => entry.permiso);
	const asignaciones = db.usuario_roles
		.filter((entry) => entry.rol_codigo === rol.codigo)
		.sort((a, b) => {
			if (a.activo !== b.activo) {
				return a.activo ? -1 : 1;
			}
			return b.fecha_asignacion.localeCompare(a.fecha_asignacion);
		})
		.map((entry) => buildAssignmentDetail(db, entry));

	return {
		...listItem,
		permisos_codigos: permisosCodigos,
		asignaciones,
	};
}

function buildPermissionListItem(db: MockDatabase, permiso: Permiso): PermissionListItem {
	const roles = db.rol_permisos
		.filter((entry) => entry.permiso === permiso.codigo)
		.map((entry) => entry.rol);

	return {
		...permiso,
		roles,
	};
}

function syncUserCanonicalRoles(db: MockDatabase, usuarioId: number): void {
	const usuario = db.usuarios.find((item) => item.usuario_id === usuarioId);
	if (!usuario) {
		return;
	}

	const activeCanonical = db.usuario_roles
		.filter((entry) => entry.usuario_id === usuarioId && entry.activo)
		.map((entry) => entry.rol_codigo)
		.filter(isCanonicalRoleCode);

	const preservedNonAssignable = usuario.roles.filter(
		(code) => code === "USR-P" || code === "SIS-O"
	);

	const merged = Array.from(new Set<RolCodigo>([...activeCanonical, ...preservedNonAssignable]));
	usuario.roles = merged.length > 0 ? merged : ["USR-P"];
	usuario.es_staff = usuario.roles.includes("ADM-S");
	usuario.actualizado_en = new Date().toISOString();
}

export class MockRolesAdminRepository implements RolesAdminRepository {
	async listRoles(
		actor: RolesAdminActor,
		filters: RoleFilters = {}
	): Promise<Paginated<RoleListItem>> {
		await simulateLatency("list");
		throwMockScenario(getMockErrorScenario());
		assertCanRead(actor);

		const db = getMockDb();
		const term = normalizeSearchText(filters.search ?? "");

		let items = db.roles.map((rol) => buildRoleListItem(db, rol));

		if (term) {
			items = items.filter(
				(item) =>
					normalizeSearchText(item.codigo).includes(term) ||
					normalizeSearchText(item.nombre).includes(term) ||
					normalizeSearchText(item.descripcion).includes(term)
			);
		}

		if (typeof filters.activo === "boolean") {
			items = items.filter((item) => item.activo === filters.activo);
		}

		if (typeof filters.es_asignable === "boolean") {
			items = items.filter((item) => item.es_asignable === filters.es_asignable);
		}

		items.sort((a, b) => a.orden - b.orden || a.codigo.localeCompare(b.codigo));

		return paginate(items, filters.page, filters.page_size);
	}

	async getRoleDetail(actor: RolesAdminActor, codigo: string): Promise<RoleDetail> {
		await simulateLatency("list");
		throwMockScenario(getMockErrorScenario());
		assertCanRead(actor);

		const db = getMockDb();
		const normalized = codigo.trim().toUpperCase();
		const rol = db.roles.find((item) => item.codigo.toUpperCase() === normalized);
		if (!rol) {
			throw notFoundError("Rol", codigo);
		}

		return buildRoleDetail(db, rol);
	}

	async createRole(actor: RolesAdminActor, payload: CreateRolePayload): Promise<RoleListItem> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());
		assertCanWrite(actor);

		const parsed = createRoleSchema.safeParse(payload);
		if (!parsed.success) {
			throw validationError("Revisa los datos del rol.", zodErrorToFields(parsed.error));
		}

		const data = parsed.data;
		const existing = getMockDb().roles.find(
			(item) => item.codigo.toUpperCase() === data.codigo.toUpperCase()
		);
		if (existing) {
			throw conflictError(`Ya existe un rol con el código "${data.codigo}".`, {
				codigo: ["Este código de rol ya está registrado."],
			});
		}

		const now = new Date().toISOString();
		const { created, auditLog } = mutateMockDb((db) => {
			const rol: Rol = {
				codigo: data.codigo,
				nombre: data.nombre,
				descripcion: data.descripcion,
				es_sistema: false,
				es_asignable: data.es_asignable,
				orden: data.orden,
				activo: data.activo ?? true,
				creado_en: now,
				actualizado_en: now,
			};
			db.roles.push(rol);

			const log = appendAuditLog(db, {
				entidad_tipo: "rol",
				entidad_id: rol.codigo,
				operacion: "crear",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: `Creación del rol ${rol.codigo} (${rol.nombre}).`,
				valores_anteriores: null,
				valores_nuevos: {
					codigo: rol.codigo,
					nombre: rol.nombre,
					es_asignable: rol.es_asignable,
					orden: rol.orden,
					activo: rol.activo,
				},
				fecha: now,
				origen: "demo",
			});

			return { created: buildRoleListItem(db, rol), auditLog: log };
		});

		mockEvents.emit("audit.logged", auditLog);
		return created;
	}

	async updateRole(
		actor: RolesAdminActor,
		codigo: string,
		payload: UpdateRolePayload
	): Promise<RoleDetail> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());
		assertCanWrite(actor);

		const parsed = updateRoleSchema.safeParse(payload);
		if (!parsed.success) {
			throw validationError("Revisa los datos del rol.", zodErrorToFields(parsed.error));
		}

		const data = parsed.data;
		const normalized = codigo.trim().toUpperCase();
		const currentRole = getMockDb().roles.find((item) => item.codigo.toUpperCase() === normalized);
		if (!currentRole) {
			throw notFoundError("Rol", codigo);
		}

		if (currentRole.es_sistema && data.es_asignable) {
			throw validationError("Los roles de sistema no pueden marcarse como asignables (RN-05).", {
				es_asignable: [
					"Los roles de sistema (USR-P, SIS-O) no pueden marcarse como asignables (RN-05).",
				],
			});
		}

		if (currentRole.codigo === "ADM-S" && !data.activo) {
			throw validationError("No es posible desactivar el rol Administrador del Sistema (ADM-S).", {
				activo: ["No es posible desactivar el rol Administrador del Sistema (ADM-S)."],
			});
		}

		const now = new Date().toISOString();
		const { detail, auditLog } = mutateMockDb((db) => {
			const rol = db.roles.find((item) => item.codigo.toUpperCase() === normalized);
			if (!rol) {
				throw notFoundError("Rol", codigo);
			}

			const before = {
				nombre: rol.nombre,
				descripcion: rol.descripcion,
				orden: rol.orden,
				es_asignable: rol.es_asignable,
				activo: rol.activo,
			};

			rol.nombre = data.nombre;
			rol.descripcion = data.descripcion;
			rol.orden = data.orden;
			rol.es_asignable = rol.es_sistema ? false : data.es_asignable;
			rol.activo = rol.codigo === "ADM-S" ? true : data.activo;
			rol.actualizado_en = now;

			const log = appendAuditLog(db, {
				entidad_tipo: "rol",
				entidad_id: rol.codigo,
				operacion: "actualizar",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: `Actualización de datos del rol ${rol.codigo}.`,
				valores_anteriores: before,
				valores_nuevos: {
					nombre: rol.nombre,
					descripcion: rol.descripcion,
					orden: rol.orden,
					es_asignable: rol.es_asignable,
					activo: rol.activo,
				},
				fecha: now,
				origen: "demo",
			});

			return { detail: buildRoleDetail(db, rol), auditLog: log };
		});

		mockEvents.emit("audit.logged", auditLog);
		return detail;
	}

	async toggleRoleActive(
		actor: RolesAdminActor,
		codigo: string,
		activo: boolean
	): Promise<RoleListItem> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());
		assertCanWrite(actor);

		const normalized = codigo.trim().toUpperCase();
		const currentRole = getMockDb().roles.find((item) => item.codigo.toUpperCase() === normalized);
		if (!currentRole) {
			throw notFoundError("Rol", codigo);
		}

		if (currentRole.codigo === "ADM-S" && !activo) {
			throw validationError("No es posible desactivar el rol Administrador del Sistema (ADM-S).", {
				activo: ["No es posible desactivar el rol Administrador del Sistema (ADM-S)."],
			});
		}

		if (currentRole.es_sistema && !activo) {
			throw validationError("Los roles de sistema no pueden desactivarse.", {
				activo: ["Los roles de sistema no pueden desactivarse."],
			});
		}

		const now = new Date().toISOString();
		const { updated, auditLog } = mutateMockDb((db) => {
			const rol = db.roles.find((item) => item.codigo.toUpperCase() === normalized);
			if (!rol) {
				throw notFoundError("Rol", codigo);
			}

			const previous = rol.activo;
			rol.activo = activo;
			rol.actualizado_en = now;

			const log = appendAuditLog(db, {
				entidad_tipo: "rol",
				entidad_id: rol.codigo,
				operacion: "actualizar",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: activo
					? `Activación del rol ${rol.codigo}.`
					: `Desactivación del rol ${rol.codigo}.`,
				valores_anteriores: { activo: previous },
				valores_nuevos: { activo: rol.activo },
				fecha: now,
				origen: "demo",
			});

			return { updated: buildRoleListItem(db, rol), auditLog: log };
		});

		mockEvents.emit("audit.logged", auditLog);
		return updated;
	}

	async updateRolePermissions(
		actor: RolesAdminActor,
		codigo: string,
		permisos_codigos: string[]
	): Promise<RoleDetail> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());
		assertCanWrite(actor);

		const dbSnapshot = getMockDb();
		const normalized = codigo.trim().toUpperCase();
		const currentRole = dbSnapshot.roles.find((item) => item.codigo.toUpperCase() === normalized);
		if (!currentRole) {
			throw notFoundError("Rol", codigo);
		}

		const validCodes = new Set(dbSnapshot.permisos.map((item) => item.codigo));
		const uniqueRequested = Array.from(new Set(permisos_codigos.map((item) => item.trim())));
		const invalid = uniqueRequested.filter((item) => !validCodes.has(item));

		if (invalid.length > 0) {
			throw validationError(`Permisos desconocidos en el catálogo: ${invalid.join(", ")}.`, {
				permisos_codigos: [`Permisos desconocidos en el catálogo: ${invalid.join(", ")}.`],
			});
		}

		const now = new Date().toISOString();
		const { detail, auditLog } = mutateMockDb((db) => {
			const rol = db.roles.find((item) => item.codigo.toUpperCase() === normalized);
			if (!rol) {
				throw notFoundError("Rol", codigo);
			}

			const previous = db.rol_permisos
				.filter((entry) => entry.rol === rol.codigo)
				.map((entry) => entry.permiso)
				.sort();

			db.rol_permisos = db.rol_permisos.filter((entry) => entry.rol !== rol.codigo);
			for (const permisoCodigo of uniqueRequested) {
				db.rol_permisos.push({ rol: rol.codigo, permiso: permisoCodigo });
			}
			rol.actualizado_en = now;

			const log = appendAuditLog(db, {
				entidad_tipo: "rol_permiso",
				entidad_id: rol.codigo,
				operacion: "actualizar",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: `Actualización de matriz de permisos del rol ${rol.codigo}.`,
				valores_anteriores: { permisos: previous },
				valores_nuevos: { permisos: [...uniqueRequested].sort() },
				fecha: now,
				origen: "demo",
			});

			return { detail: buildRoleDetail(db, rol), auditLog: log };
		});

		mockEvents.emit("audit.logged", auditLog);
		return detail;
	}

	async listPermissions(
		actor: RolesAdminActor,
		filters: PermissionFilters = {}
	): Promise<Paginated<PermissionListItem>> {
		await simulateLatency("list");
		throwMockScenario(getMockErrorScenario());
		assertCanRead(actor);

		const db = getMockDb();
		const term = normalizeSearchText(filters.search ?? "");
		const recursoFilter = filters.recurso?.trim().toLowerCase() ?? "";
		const accionFilter = filters.accion?.trim().toLowerCase() ?? "";
		const moduloFilter = filters.modulo?.trim().toUpperCase() ?? "";

		let items = db.permisos.map((permiso) => buildPermissionListItem(db, permiso));

		if (term) {
			items = items.filter(
				(item) =>
					normalizeSearchText(item.codigo).includes(term) ||
					normalizeSearchText(item.nombre).includes(term) ||
					normalizeSearchText(item.descripcion).includes(term) ||
					normalizeSearchText(item.recurso).includes(term)
			);
		}

		if (recursoFilter && recursoFilter !== "all") {
			items = items.filter((item) => item.recurso.toLowerCase() === recursoFilter);
		}

		if (accionFilter && accionFilter !== "all") {
			items = items.filter((item) => item.accion.toLowerCase() === accionFilter);
		}

		if (moduloFilter && moduloFilter !== "ALL") {
			items = items.filter((item) => item.modulo.toUpperCase() === moduloFilter);
		}

		items.sort((a, b) => a.recurso.localeCompare(b.recurso) || a.accion.localeCompare(b.accion));

		return paginate(items, filters.page, filters.page_size);
	}

	async createPermission(
		actor: RolesAdminActor,
		payload: CreatePermissionPayload
	): Promise<PermissionListItem> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());
		assertCanWrite(actor);

		const parsed = createPermissionSchema.safeParse(payload);
		if (!parsed.success) {
			throw validationError("Revisa los datos del permiso.", zodErrorToFields(parsed.error));
		}

		const data = parsed.data;
		const exists = getMockDb().permisos.some((item) => item.codigo === data.codigo);
		if (exists) {
			throw conflictError(`Ya existe un permiso con el código "${data.codigo}".`, {
				codigo: ["Este código de permiso ya está registrado."],
			});
		}

		const [recurso, accion] = data.codigo.split(":");
		const now = new Date().toISOString();

		const { created, auditLog } = mutateMockDb((db) => {
			const permiso: Permiso = {
				codigo: data.codigo,
				recurso,
				accion,
				nombre: data.nombre,
				descripcion: data.descripcion,
				modulo: data.modulo.toUpperCase(),
			};
			db.permisos.push(permiso);

			const log = appendAuditLog(db, {
				entidad_tipo: "permiso",
				entidad_id: permiso.codigo,
				operacion: "crear",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: `Alta de permiso atómico ${permiso.codigo}.`,
				valores_anteriores: null,
				valores_nuevos: {
					codigo: permiso.codigo,
					nombre: permiso.nombre,
					modulo: permiso.modulo,
				},
				fecha: now,
				origen: "demo",
			});

			return { created: buildPermissionListItem(db, permiso), auditLog: log };
		});

		mockEvents.emit("audit.logged", auditLog);
		return created;
	}

	async listAssignableUsers(actor: RolesAdminActor): Promise<UsuarioDemo[]> {
		await simulateLatency("list");
		throwMockScenario(getMockErrorScenario());
		assertCanRead(actor);

		return getMockDb()
			.usuarios.filter((item) => item.activo)
			.map((item) => ({ ...item, roles: [...item.roles] }))
			.sort((a, b) => a.nombres.localeCompare(b.nombres));
	}

	async assignRole(actor: RolesAdminActor, payload: AssignRolePayload): Promise<UsuarioRolDetalle> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());
		assertCanWrite(actor);

		const parsed = assignRoleSchema.safeParse(payload);
		if (!parsed.success) {
			throw validationError("Revisa los datos de la asignación.", zodErrorToFields(parsed.error));
		}

		const data = parsed.data;
		const dbSnapshot = getMockDb();
		const usuario = dbSnapshot.usuarios.find((item) => item.usuario_id === data.usuario_id);
		if (!usuario) {
			throw notFoundError("Usuario", String(data.usuario_id));
		}

		const normalizedRole = data.rol_codigo.trim().toUpperCase();
		const rol = dbSnapshot.roles.find((item) => item.codigo.toUpperCase() === normalizedRole);
		if (!rol) {
			throw notFoundError("Rol", data.rol_codigo);
		}

		if (!rol.es_asignable) {
			throw validationError(`El rol ${rol.codigo} no es asignable (RN-04/RN-05).`, {
				rol_codigo: [`El rol ${rol.codigo} no es asignable (RN-04/RN-05).`],
			});
		}

		if (!rol.activo) {
			throw validationError(`El rol ${rol.codigo} está inactivo y no puede asignarse.`, {
				rol_codigo: [`El rol ${rol.codigo} está inactivo y no puede asignarse.`],
			});
		}

		const duplicateActive = dbSnapshot.usuario_roles.some(
			(entry) =>
				entry.usuario_id === usuario.usuario_id && entry.rol_codigo === rol.codigo && entry.activo
		);
		if (duplicateActive) {
			throw conflictError(
				`${formatUserFullName(usuario)} ya tiene una asignación activa del rol ${rol.codigo} (RN-02).`,
				{
					usuario_id: ["Este usuario ya posee este rol activo."],
				}
			);
		}

		const rolSuplido =
			data.es_suplencia && data.rol_suplido_codigo
				? dbSnapshot.roles.find(
						(item) => item.codigo.toUpperCase() === data.rol_suplido_codigo?.toUpperCase()
					)
				: null;

		if (data.es_suplencia && !rolSuplido) {
			throw validationError("El rol suplido indicado no existe en el catálogo (RN-08).", {
				rol_suplido_codigo: ["El rol suplido indicado no existe en el catálogo (RN-08)."],
			});
		}

		const now = new Date().toISOString();
		const { created, auditLog } = mutateMockDb((db) => {
			const assignment: UsuarioRol = {
				usuario_rol_id: nextMockId(
					"UROL",
					db.usuario_roles.map((item) => item.usuario_rol_id)
				),
				usuario_id: usuario.usuario_id,
				rol_codigo: rol.codigo,
				activo: true,
				fecha_asignacion: now,
				fecha_vencimiento: data.fecha_vencimiento
					? `${data.fecha_vencimiento}T23:59:59.000Z`
					: null,
				fecha_revocacion: null,
				motivo_asignacion: data.motivo_asignacion,
				motivo_revocacion: null,
				asignado_por_id: actor.usuario_id,
				revocado_por_id: null,
				es_suplencia: Boolean(data.es_suplencia),
				rol_suplido_codigo: rolSuplido ? rolSuplido.codigo : null,
				origen: "demo",
			};

			db.usuario_roles.push(assignment);
			syncUserCanonicalRoles(db, usuario.usuario_id);

			const log = appendAuditLog(db, {
				entidad_tipo: "usuario_rol",
				entidad_id: assignment.usuario_rol_id,
				operacion: "asignar",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: data.motivo_asignacion,
				valores_anteriores: null,
				valores_nuevos: {
					usuario_id: usuario.usuario_id,
					rol_codigo: rol.codigo,
					fecha_vencimiento: assignment.fecha_vencimiento,
					es_suplencia: assignment.es_suplencia,
					rol_suplido_codigo: assignment.rol_suplido_codigo,
				},
				fecha: now,
				origen: "demo",
			});

			return { created: buildAssignmentDetail(db, assignment), auditLog: log };
		});

		mockEvents.emit("audit.logged", auditLog);
		return created;
	}

	async revokeRole(
		actor: RolesAdminActor,
		usuario_rol_id: string,
		payload: RevokeRolePayload
	): Promise<UsuarioRolDetalle> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());
		assertCanWrite(actor);

		const parsed = revokeRoleSchema.safeParse(payload);
		if (!parsed.success) {
			throw validationError("Revisa el motivo de la revocación.", zodErrorToFields(parsed.error));
		}

		const existing = getMockDb().usuario_roles.find(
			(item) => item.usuario_rol_id === usuario_rol_id
		);
		if (!existing) {
			throw notFoundError("Asignación de rol", usuario_rol_id);
		}

		if (!existing.activo) {
			throw conflictError("Esta asignación de rol ya fue revocada previamente.");
		}

		const now = new Date().toISOString();
		const { updated, auditLog } = mutateMockDb((db) => {
			const assignment = db.usuario_roles.find((item) => item.usuario_rol_id === usuario_rol_id);
			if (!assignment) {
				throw notFoundError("Asignación de rol", usuario_rol_id);
			}

			assignment.activo = false;
			assignment.fecha_revocacion = now;
			assignment.revocado_por_id = actor.usuario_id;
			assignment.motivo_revocacion = parsed.data.motivo_revocacion;

			syncUserCanonicalRoles(db, assignment.usuario_id);

			const log = appendAuditLog(db, {
				entidad_tipo: "usuario_rol",
				entidad_id: assignment.usuario_rol_id,
				operacion: "revocar",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: parsed.data.motivo_revocacion,
				valores_anteriores: {
					usuario_id: assignment.usuario_id,
					rol_codigo: assignment.rol_codigo,
					activo: true,
				},
				valores_nuevos: {
					usuario_id: assignment.usuario_id,
					rol_codigo: assignment.rol_codigo,
					activo: false,
					fecha_revocacion: now,
				},
				fecha: now,
				origen: "demo",
			});

			return { updated: buildAssignmentDetail(db, assignment), auditLog: log };
		});

		mockEvents.emit("audit.logged", auditLog);
		return updated;
	}
}

export const rolesAdminRepository: RolesAdminRepository = new MockRolesAdminRepository();
