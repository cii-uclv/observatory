/**
 * UserForm Component
 */

"use client";

import { useState } from "react";

import { Button, Card } from "@/components/ui";

import { createUserSchema, updateUserSchema } from "../schemas";
import type { CreateUserDto, UpdateUserDto, User } from "../types";

interface UserFormProps {
	onSubmit: (data: CreateUserDto | UpdateUserDto) => Promise<void>;
	initialData?: User;
	mode?: "create" | "edit";
}

export function UserForm({ onSubmit, initialData, mode = "create" }: UserFormProps) {
	const [formData, setFormData] = useState({
		username: initialData?.username ?? "",
		email: initialData?.email ?? "",
		password: "",
		first_name: initialData?.first_name ?? "",
		last_name: initialData?.last_name ?? "",
		phone: initialData?.phone ?? "",
		birth_date: initialData?.birth_date ?? "",
		address: initialData?.address ?? "",
		is_staff: initialData?.is_staff ?? false,
		is_superuser: initialData?.is_superuser ?? false,
		is_active: initialData?.is_active ?? true,
	});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [isSubmitting, setIsSubmitting] = useState(false);

	function handleChange(field: string, value: string | boolean) {
		setFormData((prev) => ({ ...prev, [field]: value }));
		if (errors[field]) {
			setErrors((prev) => {
				const next = { ...prev };
				delete next[field];
				return next;
			});
		}
	}

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setIsSubmitting(true);
		setErrors({});

		try {
			const schema = mode === "create" ? createUserSchema : updateUserSchema;
			const validated = schema.parse(formData);

			if (mode === "edit" && !validated.password) {
				delete (validated as UpdateUserDto).password;
			}

			await onSubmit(validated as CreateUserDto | UpdateUserDto);
		} catch (error) {
			if (error instanceof Error) {
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				if ((error as any).name === "ZodError") {
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					const zodError = error as any;
					const fieldErrors: Record<string, string> = {};
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					zodError.issues?.forEach((err: any) => {
						if (err.path && Array.isArray(err.path) && err.path.length > 0) {
							fieldErrors[err.path[0] as string] = err.message as string;
						}
					});
					setErrors(fieldErrors);
				} else {
					setErrors({ submit: error.message });
				}
			}
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<Card>
			<form onSubmit={handleSubmit} className="space-y-4">
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div>
						<label htmlFor="username" className="mb-2 block text-sm font-medium">
							Usuario
						</label>
						<input
							id="username"
							type="text"
							value={formData.username}
							onChange={(e) => handleChange("username", e.target.value)}
							className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
							aria-invalid={errors.username ? "true" : "false"}
							aria-describedby={errors.username ? "username-error" : undefined}
						/>
						{errors.username && (
							<p id="username-error" className="text-destructive mt-1 text-sm" role="alert">
								{errors.username}
							</p>
						)}
					</div>

					<div>
						<label htmlFor="email" className="mb-2 block text-sm font-medium">
							Email
						</label>
						<input
							id="email"
							type="email"
							value={formData.email}
							onChange={(e) => handleChange("email", e.target.value)}
							className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
							aria-invalid={errors.email ? "true" : "false"}
							aria-describedby={errors.email ? "email-error" : undefined}
						/>
						{errors.email && (
							<p id="email-error" className="text-destructive mt-1 text-sm" role="alert">
								{errors.email}
							</p>
						)}
					</div>

					<div>
						<label htmlFor="first_name" className="mb-2 block text-sm font-medium">
							Nombres
						</label>
						<input
							id="first_name"
							type="text"
							value={formData.first_name}
							onChange={(e) => handleChange("first_name", e.target.value)}
							className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
							aria-invalid={errors.first_name ? "true" : "false"}
						/>
						{errors.first_name && (
							<p className="text-destructive mt-1 text-sm" role="alert">
								{errors.first_name}
							</p>
						)}
					</div>

					<div>
						<label htmlFor="last_name" className="mb-2 block text-sm font-medium">
							Apellidos
						</label>
						<input
							id="last_name"
							type="text"
							value={formData.last_name}
							onChange={(e) => handleChange("last_name", e.target.value)}
							className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
							aria-invalid={errors.last_name ? "true" : "false"}
						/>
						{errors.last_name && (
							<p className="text-destructive mt-1 text-sm" role="alert">
								{errors.last_name}
							</p>
						)}
					</div>

					<div>
						<label htmlFor="phone" className="mb-2 block text-sm font-medium">
							Teléfono
						</label>
						<input
							id="phone"
							type="tel"
							value={formData.phone ?? ""}
							onChange={(e) => handleChange("phone", e.target.value)}
							className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
							aria-invalid={errors.phone ? "true" : "false"}
						/>
						{errors.phone && (
							<p className="text-destructive mt-1 text-sm" role="alert">
								{errors.phone}
							</p>
						)}
					</div>

					<div>
						<label htmlFor="birth_date" className="mb-2 block text-sm font-medium">
							Fecha de nacimiento
						</label>
						<input
							id="birth_date"
							type="date"
							value={formData.birth_date ?? ""}
							onChange={(e) => handleChange("birth_date", e.target.value)}
							className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
						/>
					</div>
				</div>

				<div>
					<label htmlFor="address" className="mb-2 block text-sm font-medium">
						Dirección
					</label>
					<input
						id="address"
						type="text"
						value={formData.address ?? ""}
						onChange={(e) => handleChange("address", e.target.value)}
						className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
					/>
				</div>

				<div>
					<label htmlFor="password" className="mb-2 block text-sm font-medium">
						{mode === "create" ? "Contraseña" : "Nueva contraseña (opcional)"}
					</label>
					<input
						id="password"
						type="password"
						value={formData.password}
						onChange={(e) => handleChange("password", e.target.value)}
						className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
						aria-invalid={errors.password ? "true" : "false"}
					/>
					{errors.password && (
						<p className="text-destructive mt-1 text-sm" role="alert">
							{errors.password}
						</p>
					)}
				</div>

				<div className="flex flex-wrap gap-4">
					<label className="flex items-center gap-2 text-sm">
						<input
							type="checkbox"
							checked={formData.is_active}
							onChange={(e) => handleChange("is_active", e.target.checked)}
						/>
						Activo
					</label>
					<label className="flex items-center gap-2 text-sm">
						<input
							type="checkbox"
							checked={formData.is_staff}
							onChange={(e) => handleChange("is_staff", e.target.checked)}
						/>
						Staff
					</label>
					<label className="flex items-center gap-2 text-sm">
						<input
							type="checkbox"
							checked={formData.is_superuser}
							onChange={(e) => handleChange("is_superuser", e.target.checked)}
						/>
						Superusuario
					</label>
				</div>

				{errors.submit && (
					<p className="text-destructive text-sm" role="alert">
						{errors.submit}
					</p>
				)}

				<Button type="submit" disabled={isSubmitting} fullWidth>
					{isSubmitting
						? "Enviando..."
						: mode === "create"
							? "Crear usuario"
							: "Actualizar usuario"}
				</Button>
			</form>
		</Card>
	);
}
