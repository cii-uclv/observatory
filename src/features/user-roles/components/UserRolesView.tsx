"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Card } from "@/components/ui";

import type { ProfileRoleCode } from "../types";

import { RoleProfileEditor } from "./RoleProfileEditor";
import { UserRoleForm } from "./UserRoleForm";
import { UserRoleList } from "./UserRoleList";

const PROFILE_CODES: ProfileRoleCode[] = ["DIR-E", "ANA-S", "INV-E", "GES-I", "ESP-T", "COM-C"];

function asProfileRoleCode(code: string): ProfileRoleCode | undefined {
	return PROFILE_CODES.includes(code as ProfileRoleCode) ? (code as ProfileRoleCode) : undefined;
}

function parsePositiveInt(value: string | null): number | undefined {
	if (!value) return undefined;
	const parsed = Number(value);
	return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function UserRolesView() {
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();

	const userIdFilter = parsePositiveInt(searchParams.get("user_id"));
	const roleIdFilter = parsePositiveInt(searchParams.get("role_id"));

	const [profileTarget, setProfileTarget] = useState<{
		userId: number;
		roleCode?: ProfileRoleCode;
	} | null>(null);

	function setQueryParam(key: "user_id" | "role_id", value: number | undefined) {
		const next = new URLSearchParams(searchParams.toString());
		if (value) {
			next.set(key, String(value));
		} else {
			next.delete(key);
		}
		const query = next.toString();
		router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
	}

	return (
		<div className="space-y-6">
			<Card className="p-5">
				<h2 className="mb-4 text-lg font-semibold">Asignar roles</h2>
				<UserRoleForm fixedUserId={userIdFilter} />
			</Card>

			<Card className="p-5">
				<h2 className="mb-4 text-lg font-semibold">Asignaciones usuario–rol</h2>
				<UserRoleList
					userIdFilter={userIdFilter}
					roleIdFilter={roleIdFilter}
					onUserIdFilterChange={(userId) => setQueryParam("user_id", userId)}
					onRoleIdFilterChange={(roleId) => setQueryParam("role_id", roleId)}
					onSelectProfile={(userId, roleCode) =>
						setProfileTarget({
							userId,
							roleCode: asProfileRoleCode(roleCode),
						})
					}
				/>
			</Card>

			{profileTarget && (
				<Card className="p-5">
					<h2 className="mb-4 text-lg font-semibold">
						Perfiles satélite del usuario #{profileTarget.userId}
					</h2>
					<RoleProfileEditor
						key={`${profileTarget.userId}-${profileTarget.roleCode ?? "none"}`}
						userId={profileTarget.userId}
						initialRoleCode={profileTarget.roleCode}
					/>
				</Card>
			)}
		</div>
	);
}
