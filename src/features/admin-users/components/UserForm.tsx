"use client";

import { type ReactNode, useState } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import Link from "next/link";

import { zodResolver } from "@hookform/resolvers/zod";

import { Button, buttonVariants, Checkbox, Input, Label, Textarea } from "@/components/ui";

import { getAdminUserFormErrors } from "../lib/helpers";
import { createAdminUserSchema, updateAdminUserSchema } from "../schemas";
import type { AdminUser, AdminUserFormValues } from "../types";

interface UserFormProps {
	mode: "create" | "edit";
	initialData?: AdminUser;
	cancelHref: string;
	onSubmit: (values: AdminUserFormValues) => Promise<void>;
	children?: ReactNode;
	validateBeforeSubmit?: () => string | null;
}

interface FieldProps {
	id: keyof AdminUserFormValues;
	label: string;
	error?: string;
	required?: boolean;
	hint?: string;
	type?: string;
	placeholder?: string;
	registration: UseFormRegisterReturn;
}

function TextField({
	id,
	label,
	error,
	required,
	hint,
	type = "text",
	placeholder,
	registration,
}: FieldProps) {
	const errorId = `${id}-error`;
	const hintId = `${id}-hint`;
	const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ");

	return (
		<div className="space-y-2">
			<Label htmlFor={id}>
				{label}
				{required ? (
					<span className="text-destructive ml-1" aria-label="requerido">
						*
					</span>
				) : null}
			</Label>
			<Input
				id={id}
				type={type}
				placeholder={placeholder}
				aria-invalid={Boolean(error)}
				aria-describedby={describedBy || undefined}
				variant={error ? "error" : "default"}
				{...registration}
			/>
			{hint ? (
				<p id={hintId} className="text-muted-foreground text-xs">
					{hint}
				</p>
			) : null}
			{error ? (
				<p id={errorId} role="alert" className="text-destructive text-sm">
					{error}
				</p>
			) : null}
		</div>
	);
}

function initialValues(initialData?: AdminUser): AdminUserFormValues {
	return {
		username: initialData?.username ?? "",
		email: initialData?.email ?? "",
		password: "",
		first_name: initialData?.first_name ?? "",
		last_name: initialData?.last_name ?? "",
		phone: initialData?.phone ?? "",
		birth_date: initialData?.birth_date ? initialData.birth_date.slice(0, 10) : "",
		address: initialData?.address ?? "",
		is_active: initialData?.is_active ?? true,
		is_staff: initialData?.is_staff ?? false,
		is_superuser: initialData?.is_superuser ?? false,
	};
}

export function UserForm({
	mode,
	initialData,
	cancelHref,
	onSubmit,
	children,
	validateBeforeSubmit,
}: UserFormProps) {
	const schema = mode === "create" ? createAdminUserSchema : updateAdminUserSchema;
	const {
		register,
		handleSubmit,
		setError,
		clearErrors,
		formState: { errors, isSubmitting },
	} = useForm<AdminUserFormValues>({
		resolver: zodResolver(schema),
		defaultValues: initialValues(initialData),
		mode: "onTouched",
	});

	const [submitError, setSubmitError] = useState<string | null>(null);

	async function submit(values: AdminUserFormValues) {
		setSubmitError(null);
		clearErrors();
		if (validateBeforeSubmit) {
			const validationError = validateBeforeSubmit();
			if (validationError) {
				setSubmitError(validationError);
				return;
			}
		}
		try {
			await onSubmit(values);
		} catch (error) {
			const mapped = getAdminUserFormErrors(error);
			for (const [field, message] of Object.entries(mapped)) {
				if (!message) continue;
				if (field === "submit") {
					setSubmitError(message);
				} else {
					setError(field as keyof AdminUserFormValues, {
						type: "server",
						message,
					});
				}
			}
		}
	}

	return (
		<form onSubmit={handleSubmit(submit)} className="space-y-6" noValidate>
			<section className="space-y-4">
				<div>
					<h3 className="text-base font-semibold">Datos de acceso</h3>
					<p className="text-muted-foreground text-sm">
						Credenciales de inicio de sesión y privilegios de la cuenta.
					</p>
				</div>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<TextField
						id="username"
						label="Usuario"
						required
						error={errors.username?.message}
						registration={register("username")}
					/>
					<TextField
						id="email"
						label="Correo electrónico"
						type="email"
						required
						error={errors.email?.message}
						registration={register("email")}
					/>
					<TextField
						id="password"
						label={mode === "create" ? "Contraseña" : "Nueva contraseña"}
						type="password"
						required={mode === "create"}
						hint={
							mode === "create"
								? "Mínimo 8 caracteres."
								: "Opcional: déjala vacía para conservar la contraseña actual."
						}
						error={errors.password?.message}
						registration={register("password")}
					/>
				</div>

				<fieldset className="space-y-3">
					<legend className="text-sm font-medium">Estado y privilegios</legend>
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
						<Checkbox
							id="is_active"
							label="Cuenta activa"
							description="Permite iniciar sesión."
							{...register("is_active")}
						/>
						<Checkbox
							id="is_staff"
							label="Staff"
							description="Acceso al panel de administración."
							{...register("is_staff")}
						/>
						<Checkbox
							id="is_superuser"
							label="Superusuario"
							description="Control total, incluidos roles y permisos."
							{...register("is_superuser")}
						/>
					</div>
				</fieldset>
			</section>

			<div className="border-border border-t" />

			<section className="space-y-4">
				<div>
					<h3 className="text-base font-semibold">Datos personales</h3>
					<p className="text-muted-foreground text-sm">
						Información de contacto y perfil unificado del usuario.
					</p>
				</div>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<TextField
						id="first_name"
						label="Nombres"
						required
						error={errors.first_name?.message}
						registration={register("first_name")}
					/>
					<TextField
						id="last_name"
						label="Apellidos"
						required
						error={errors.last_name?.message}
						registration={register("last_name")}
					/>
					<TextField
						id="phone"
						label="Teléfono"
						type="tel"
						placeholder="+53 5555 5555"
						error={errors.phone?.message}
						registration={register("phone")}
					/>
					<TextField
						id="birth_date"
						label="Fecha de nacimiento"
						type="date"
						error={errors.birth_date?.message}
						registration={register("birth_date")}
					/>
				</div>
				<div className="space-y-2">
					<Label htmlFor="address">Dirección</Label>
					<Textarea
						id="address"
						rows={2}
						aria-invalid={Boolean(errors.address)}
						aria-describedby={errors.address ? "address-error" : undefined}
						variant={errors.address ? "error" : "default"}
						{...register("address")}
					/>
					{errors.address?.message ? (
						<p id="address-error" role="alert" className="text-destructive text-sm">
							{errors.address.message}
						</p>
					) : null}
				</div>
			</section>

			{children}

			{submitError ? (
				<p className="text-destructive text-sm" role="alert">
					{submitError}
				</p>
			) : null}

			<div className="flex flex-wrap gap-2">
				<Button type="submit" loading={isSubmitting}>
					{isSubmitting
						? mode === "create"
							? "Creando usuario…"
							: "Actualizando usuario…"
						: mode === "create"
							? "Crear usuario"
							: "Actualizar usuario"}
				</Button>
				<Link href={cancelHref} className={buttonVariants({ variant: "outline" })}>
					Cancelar
				</Link>
			</div>
		</form>
	);
}
