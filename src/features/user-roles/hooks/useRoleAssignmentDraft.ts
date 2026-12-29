"use client";

import { useState } from "react";

import { createEmptyProfile } from "../lib/role-assignment";
import type { ProfileInputPayload, RoleCode } from "../types";

export interface RoleAssignmentDraft {
	selectedRoles: RoleCode[];
	profiles: Partial<Record<RoleCode, ProfileInputPayload>>;
	expiresAt: string;
	assignmentReason: string;
	toggleRole: (code: RoleCode) => void;
	updateProfileField: (code: RoleCode, patch: Record<string, unknown>) => void;
	setExpiresAt: (value: string) => void;
	setAssignmentReason: (value: string) => void;
	reset: () => void;
}

interface UseRoleAssignmentDraftOptions {
	initialReason?: string;
	onChange?: () => void;
}

export function useRoleAssignmentDraft(
	options: UseRoleAssignmentDraftOptions = {}
): RoleAssignmentDraft {
	const initialReason = options.initialReason ?? "";
	const onChange = options.onChange;
	const [selectedRoles, setSelectedRoles] = useState<RoleCode[]>([]);
	const [profiles, setProfiles] = useState<Partial<Record<RoleCode, ProfileInputPayload>>>({});
	const [expiresAt, setExpiresAt] = useState("");
	const [assignmentReason, setAssignmentReason] = useState(initialReason);

	function toggleRole(code: RoleCode) {
		onChange?.();
		if (selectedRoles.includes(code)) {
			setSelectedRoles((prev) => prev.filter((item) => item !== code));
			setProfiles((current) => {
				const next = { ...current };
				delete next[code];
				return next;
			});
			return;
		}
		setSelectedRoles((prev) => [...prev, code]);
		setProfiles((current) => ({ ...current, [code]: createEmptyProfile(code) }));
	}

	function updateProfileField(code: RoleCode, patch: Record<string, unknown>) {
		onChange?.();
		setProfiles((prev) => ({
			...prev,
			[code]: { ...(prev[code] ?? {}), ...patch } as ProfileInputPayload,
		}));
	}

	function handleExpiresAtChange(value: string) {
		onChange?.();
		setExpiresAt(value);
	}

	function handleAssignmentReasonChange(value: string) {
		onChange?.();
		setAssignmentReason(value);
	}

	function reset() {
		setSelectedRoles([]);
		setProfiles({});
		setExpiresAt("");
		setAssignmentReason(initialReason);
	}

	return {
		selectedRoles,
		profiles,
		expiresAt,
		assignmentReason,
		toggleRole,
		updateProfileField,
		setExpiresAt: handleExpiresAtChange,
		setAssignmentReason: handleAssignmentReasonChange,
		reset,
	};
}
