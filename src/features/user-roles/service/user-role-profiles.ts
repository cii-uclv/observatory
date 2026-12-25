/**
 * User-Role Profile Service
 *
 * Data layer for satellite role profiles.
 * Endpoints:
 * - GET /api/user-roles/profiles/{user_id}/
 * - GET/POST/PATCH/DELETE /api/user-roles/profiles/{user_id}/{role_code}/
 */

import { ApiError, defaultClient } from "@/lib/api/api-client";
import { API_ENDPOINTS } from "@/lib/constants";

import type {
	ProfileInputPayload,
	ProfileRoleCode,
	UserRoleProfile,
	UserRoleProfileList,
} from "../types";

export async function getUserRoleProfiles(userId: number): Promise<UserRoleProfileList> {
	try {
		return defaultClient.get<UserRoleProfileList>(`${API_ENDPOINTS.USER_ROLE_PROFILES}/${userId}/`);
	} catch (error) {
		if (error instanceof ApiError) {
			console.error("Error fetching user role profiles:", {
				type: error.type,
				status: error.status,
				message: error.message,
			});
		}
		throw error;
	}
}

export async function getUserRoleProfile(
	userId: number,
	roleCode: ProfileRoleCode
): Promise<UserRoleProfile> {
	try {
		return defaultClient.get<UserRoleProfile>(
			`${API_ENDPOINTS.USER_ROLE_PROFILES}/${userId}/${roleCode}/`
		);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error("Perfil no encontrado");
		}
		throw error;
	}
}

export async function createUserRoleProfile(
	userId: number,
	roleCode: ProfileRoleCode,
	input: ProfileInputPayload
): Promise<UserRoleProfile> {
	try {
		return defaultClient.post<UserRoleProfile>(
			`${API_ENDPOINTS.USER_ROLE_PROFILES}/${userId}/${roleCode}/`,
			input
		);
	} catch (error) {
		if (error instanceof ApiError) {
			console.error("Error creating user role profile:", {
				type: error.type,
				status: error.status,
				message: error.message,
			});
		}
		throw error;
	}
}

export async function updateUserRoleProfile(
	userId: number,
	roleCode: ProfileRoleCode,
	input: ProfileInputPayload
): Promise<UserRoleProfile> {
	try {
		return defaultClient.patch<UserRoleProfile>(
			`${API_ENDPOINTS.USER_ROLE_PROFILES}/${userId}/${roleCode}/`,
			input
		);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error("Perfil no encontrado");
		}
		throw error;
	}
}

export async function deleteUserRoleProfile(
	userId: number,
	roleCode: ProfileRoleCode
): Promise<void> {
	try {
		await defaultClient.delete(`${API_ENDPOINTS.USER_ROLE_PROFILES}/${userId}/${roleCode}/`);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error("Perfil no encontrado");
		}
		throw error;
	}
}
