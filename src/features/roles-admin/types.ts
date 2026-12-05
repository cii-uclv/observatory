import type { Paginated } from "@/lib/data";
import type { Permiso, Rol, RolCodigo, UsuarioDemo, UsuarioRol } from "@/lib/mock";

/**
 * Minimal identity passed from the app layer into the roles-admin repository
 * so `features/roles-admin` never imports `features/auth` or `features/workspace`.
 */
export interface RolesAdminActor {
	usuario_id: number;
	nombre_usuario: string;
	rol_efectivo: RolCodigo;
	is_read_only?: boolean;
}

export interface RoleListItem extends Rol {
	usuarios_activos: number;
	total_permisos: number;
}

export interface UsuarioRolDetalle extends UsuarioRol {
	usuario_nombre: string;
	nombre_usuario: string;
	correo_electronico: string;
	asignado_por_nombre: string | null;
	revocado_por_nombre: string | null;
}

export interface RoleDetail extends RoleListItem {
	permisos_codigos: string[];
	asignaciones: UsuarioRolDetalle[];
}

export interface PermissionListItem extends Permiso {
	roles: string[];
}

export interface RoleFilters {
	search?: string;
	activo?: boolean | "all";
	es_asignable?: boolean | "all";
	page?: number;
	page_size?: number;
}

export interface PermissionFilters {
	search?: string;
	recurso?: string;
	accion?: string;
	modulo?: string;
	page?: number;
	page_size?: number;
}

export interface CreateRolePayload {
	codigo: string;
	nombre: string;
	descripcion: string;
	orden: number;
	es_asignable: boolean;
	activo?: boolean;
}

export interface UpdateRolePayload {
	nombre: string;
	descripcion: string;
	orden: number;
	es_asignable: boolean;
	activo: boolean;
}

export interface CreatePermissionPayload {
	codigo: string;
	nombre: string;
	descripcion: string;
	modulo: string;
}

export interface AssignRolePayload {
	usuario_id: number;
	rol_codigo: string;
	fecha_vencimiento?: string | null;
	motivo_asignacion: string;
	es_suplencia?: boolean;
	rol_suplido_codigo?: string | null;
}

export interface RevokeRolePayload {
	motivo_revocacion: string;
}

export interface RolesAdminRepository {
	listRoles(actor: RolesAdminActor, filters?: RoleFilters): Promise<Paginated<RoleListItem>>;
	getRoleDetail(actor: RolesAdminActor, codigo: string): Promise<RoleDetail>;
	createRole(actor: RolesAdminActor, payload: CreateRolePayload): Promise<RoleListItem>;
	updateRole(
		actor: RolesAdminActor,
		codigo: string,
		payload: UpdateRolePayload
	): Promise<RoleDetail>;
	toggleRoleActive(actor: RolesAdminActor, codigo: string, activo: boolean): Promise<RoleListItem>;
	updateRolePermissions(
		actor: RolesAdminActor,
		codigo: string,
		permisos_codigos: string[]
	): Promise<RoleDetail>;
	listPermissions(
		actor: RolesAdminActor,
		filters?: PermissionFilters
	): Promise<Paginated<PermissionListItem>>;
	createPermission(
		actor: RolesAdminActor,
		payload: CreatePermissionPayload
	): Promise<PermissionListItem>;
	listAssignableUsers(actor: RolesAdminActor): Promise<UsuarioDemo[]>;
	assignRole(actor: RolesAdminActor, payload: AssignRolePayload): Promise<UsuarioRolDetalle>;
	revokeRole(
		actor: RolesAdminActor,
		usuario_rol_id: string,
		payload: RevokeRolePayload
	): Promise<UsuarioRolDetalle>;
}
