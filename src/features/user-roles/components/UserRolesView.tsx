"use client";

import { useState } from "react";

import { Card } from "@/components/ui";

import type { ProfileRoleCode } from "../types";

import { RoleProfileEditor } from "./RoleProfileEditor";
import { UserRoleForm } from "./UserRoleForm";
import { UserRoleList } from "./UserRoleList";

const PROFILE_CODES: ProfileRoleCode[] = ["DIR-E", "ANA-S", "INV-E", "GES-I", "ESP-T", "COM-C"];

function asProfileRoleCode(code: string): ProfileRoleCode | undefined {
	return PROFILE_CODES.includes(code as ProfileRoleCode) ? (code as ProfileRoleCode) : undefined;
}

export function UserRolesView() {
	const [profileTarget, setProfileTarget] = useState<{
		userId: number;
		roleCode?: ProfileRoleCode;
	} | null>(null);

	return (
		<div className="space-y-6">
			<Card className="p-5">
				<h2 className="mb-4 text-lg font-semibold">Asignar roles</h2>
				<UserRoleForm />
			</Card>

			<Card className="p-5">
				<h2 className="mb-4 text-lg font-semibold">Asignaciones usuario–rol</h2>
				<UserRoleList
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
