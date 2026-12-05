"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { rolesAdminRepository } from "../repository/roles-repository";
import type {
	AssignRolePayload,
	CreatePermissionPayload,
	CreateRolePayload,
	PermissionFilters,
	RevokeRolePayload,
	RoleFilters,
	RolesAdminActor,
	UpdateRolePayload,
} from "../types";

export const rolesAdminQueryKeys = {
	all: ["roles-admin"] as const,
	roles: (filters?: RoleFilters) => ["roles-admin", "roles", filters ?? {}] as const,
	roleDetail: (codigo: string) => ["roles-admin", "role", codigo.toUpperCase()] as const,
	permissions: (filters?: PermissionFilters) =>
		["roles-admin", "permissions", filters ?? {}] as const,
	users: () => ["roles-admin", "assignable-users"] as const,
};

export function useRolesList(actor: RolesAdminActor | null, filters?: RoleFilters) {
	return useQuery({
		queryKey: rolesAdminQueryKeys.roles(filters),
		queryFn: () => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return rolesAdminRepository.listRoles(actor, filters);
		},
		enabled: Boolean(actor),
	});
}

export function useRoleDetail(actor: RolesAdminActor | null, codigo: string) {
	return useQuery({
		queryKey: rolesAdminQueryKeys.roleDetail(codigo),
		queryFn: () => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return rolesAdminRepository.getRoleDetail(actor, codigo);
		},
		enabled: Boolean(actor && codigo),
	});
}

export function usePermissionsCatalog(actor: RolesAdminActor | null, filters?: PermissionFilters) {
	return useQuery({
		queryKey: rolesAdminQueryKeys.permissions(filters),
		queryFn: () => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return rolesAdminRepository.listPermissions(actor, filters);
		},
		enabled: Boolean(actor),
	});
}

export function useAssignableUsers(actor: RolesAdminActor | null) {
	return useQuery({
		queryKey: rolesAdminQueryKeys.users(),
		queryFn: () => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return rolesAdminRepository.listAssignableUsers(actor);
		},
		enabled: Boolean(actor),
	});
}

export function useCreateRole(actor: RolesAdminActor | null) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: CreateRolePayload) => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return rolesAdminRepository.createRole(actor, payload);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: rolesAdminQueryKeys.all });
		},
	});
}

export function useUpdateRole(actor: RolesAdminActor | null, codigo: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: UpdateRolePayload) => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return rolesAdminRepository.updateRole(actor, codigo, payload);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: rolesAdminQueryKeys.all });
		},
	});
}

export function useToggleRoleActive(actor: RolesAdminActor | null) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ codigo, activo }: { codigo: string; activo: boolean }) => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return rolesAdminRepository.toggleRoleActive(actor, codigo, activo);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: rolesAdminQueryKeys.all });
		},
	});
}

export function useUpdateRolePermissions(actor: RolesAdminActor | null, codigo: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (permisos_codigos: string[]) => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return rolesAdminRepository.updateRolePermissions(actor, codigo, permisos_codigos);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: rolesAdminQueryKeys.all });
		},
	});
}

export function useCreatePermission(actor: RolesAdminActor | null) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: CreatePermissionPayload) => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return rolesAdminRepository.createPermission(actor, payload);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: rolesAdminQueryKeys.all });
		},
	});
}

export function useAssignRole(actor: RolesAdminActor | null) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: AssignRolePayload) => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return rolesAdminRepository.assignRole(actor, payload);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: rolesAdminQueryKeys.all });
		},
	});
}

export function useRevokeRole(actor: RolesAdminActor | null) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			usuario_rol_id,
			payload,
		}: {
			usuario_rol_id: string;
			payload: RevokeRolePayload;
		}) => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return rolesAdminRepository.revokeRole(actor, usuario_rol_id, payload);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: rolesAdminQueryKeys.all });
		},
	});
}
