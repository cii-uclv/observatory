"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { solicitudesRolRepository } from "../repository/solicitudes-rol-repository";
import type {
	CreateSolicitudRolPayload,
	ResolveSolicitudRolPayload,
	SolicitudRolActor,
	SolicitudRolFilters,
} from "../types";

export const solicitudesRolQueryKeys = {
	all: ["solicitudes-rol"] as const,
	mine: (usuarioId: number) => ["solicitudes-rol", "mine", usuarioId] as const,
	list: (filters?: SolicitudRolFilters) => ["solicitudes-rol", "list", filters ?? {}] as const,
	resumen: () => ["solicitudes-rol", "resumen"] as const,
	detail: (id: string) => ["solicitudes-rol", "detail", id] as const,
};

function invalidateAll(queryClient: ReturnType<typeof useQueryClient>) {
	void queryClient.invalidateQueries({ queryKey: solicitudesRolQueryKeys.all });
}

export function useMySolicitudRol(actor: SolicitudRolActor | null) {
	return useQuery({
		queryKey: actor
			? solicitudesRolQueryKeys.mine(actor.usuario_id)
			: ["solicitudes-rol", "mine", "none"],
		queryFn: () => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return solicitudesRolRepository.getMyRequest(actor);
		},
		enabled: Boolean(actor),
		staleTime: 0,
	});
}

export function useCreateSolicitudRol(actor: SolicitudRolActor | null) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: CreateSolicitudRolPayload) => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return solicitudesRolRepository.createRequest(actor, payload);
		},
		onSuccess: () => invalidateAll(queryClient),
	});
}

export function useSolicitudesRolList(
	actor: SolicitudRolActor | null,
	filters?: SolicitudRolFilters
) {
	return useQuery({
		queryKey: solicitudesRolQueryKeys.list(filters),
		queryFn: () => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return solicitudesRolRepository.listRequests(actor, filters);
		},
		enabled: Boolean(actor),
		staleTime: 0,
	});
}

export function useSolicitudesRolResumen(actor: SolicitudRolActor | null) {
	return useQuery({
		queryKey: solicitudesRolQueryKeys.resumen(),
		queryFn: () => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return solicitudesRolRepository.getResumen(actor);
		},
		enabled: Boolean(actor),
		staleTime: 0,
	});
}

export function useSolicitudRolDetail(actor: SolicitudRolActor | null, id: string) {
	return useQuery({
		queryKey: solicitudesRolQueryKeys.detail(id),
		queryFn: () => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return solicitudesRolRepository.getRequest(actor, id);
		},
		enabled: Boolean(actor && id),
		staleTime: 0,
	});
}

export function useMarkSolicitudRolInProgress(actor: SolicitudRolActor | null) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return solicitudesRolRepository.markInProgress(actor, id);
		},
		onSuccess: (detail) => {
			queryClient.setQueryData(solicitudesRolQueryKeys.detail(detail.solicitud_rol_id), detail);
			invalidateAll(queryClient);
		},
	});
}

export function useResolveSolicitudRol(actor: SolicitudRolActor | null) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: ResolveSolicitudRolPayload }) => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return payload.decision === "aprobar"
				? solicitudesRolRepository.approveRequest(actor, id, payload)
				: solicitudesRolRepository.rejectRequest(actor, id, payload);
		},
		onSuccess: (detail) => {
			queryClient.setQueryData(solicitudesRolQueryKeys.detail(detail.solicitud_rol_id), detail);
			invalidateAll(queryClient);
		},
	});
}
