"use client";

import { useRef, useState } from "react";

import { Loader2, Search, X } from "lucide-react";

import { Button, Input } from "@/components/ui";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

import { useUserOptions } from "../hooks";
import type { UserOption } from "../types";

const MIN_SEARCH_LENGTH = 2;

function userDisplayName(user: UserOption): string {
	const fullName = `${user.first_name} ${user.last_name}`.trim();
	return fullName ? `${fullName} (${user.username})` : user.username;
}

interface UserSearchSelectProps {
	id: string;
	selectedUser: UserOption | null;
	onSelect: (user: UserOption | null) => void;
}

export function UserSearchSelect({ id, selectedUser, onSelect }: UserSearchSelectProps) {
	const [query, setQuery] = useState("");
	const [open, setOpen] = useState(false);
	const [highlighted, setHighlighted] = useState(0);
	const containerRef = useRef<HTMLDivElement>(null);
	const listboxId = `${id}-results`;

	const trimmedQuery = query.trim();
	const debouncedQuery = useDebouncedValue(trimmedQuery, 300);
	const hasEnoughChars = debouncedQuery.length >= MIN_SEARCH_LENGTH;
	const usersQuery = useUserOptions(hasEnoughChars ? debouncedQuery : undefined, {
		enabled: hasEnoughChars,
	});
	const results = hasEnoughChars ? (usersQuery.data ?? []) : [];
	const isSearching =
		trimmedQuery.length >= MIN_SEARCH_LENGTH &&
		(debouncedQuery !== trimmedQuery || usersQuery.isFetching);

	const activeIndex = Math.min(highlighted, Math.max(results.length - 1, 0));

	function clearSelection() {
		onSelect(null);
		setQuery("");
		setOpen(false);
	}

	function selectUser(user: UserOption) {
		onSelect(user);
		setQuery("");
		setOpen(false);
	}

	function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
		if (!open || results.length === 0) {
			if (event.key === "Escape") setOpen(false);
			return;
		}
		switch (event.key) {
			case "ArrowDown":
				event.preventDefault();
				setHighlighted((current) => Math.min(current + 1, results.length - 1));
				break;
			case "ArrowUp":
				event.preventDefault();
				setHighlighted((current) => Math.max(current - 1, 0));
				break;
			case "Home":
				event.preventDefault();
				setHighlighted(0);
				break;
			case "End":
				event.preventDefault();
				setHighlighted(results.length - 1);
				break;
			case "Enter": {
				event.preventDefault();
				const selected = results[activeIndex];
				if (selected) selectUser(selected);
				break;
			}
			case "Escape":
				event.preventDefault();
				setOpen(false);
				break;
			default:
				break;
		}
	}

	if (selectedUser) {
		return (
			<div className="border-border bg-muted/30 flex items-center justify-between gap-3 rounded-md border px-3 py-2">
				<div className="min-w-0">
					<div className="truncate text-sm font-medium">{userDisplayName(selectedUser)}</div>
					<div className="text-muted-foreground truncate text-xs">{selectedUser.email}</div>
				</div>
				<Button type="button" size="sm" variant="outline" onClick={clearSelection}>
					<X className="size-3.5" aria-hidden="true" />
					Cambiar
				</Button>
			</div>
		);
	}

	const showResults = open && trimmedQuery.length >= MIN_SEARCH_LENGTH;

	return (
		<div ref={containerRef} className="relative">
			<div className="relative">
				<Search
					className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
					aria-hidden="true"
				/>
				<Input
					id={id}
					role="combobox"
					aria-expanded={showResults}
					aria-controls={showResults ? listboxId : undefined}
					aria-autocomplete="list"
					autoComplete="off"
					value={query}
					onChange={(event) => {
						setQuery(event.target.value);
						setHighlighted(0);
						setOpen(true);
					}}
					onFocus={() => setOpen(true)}
					onBlur={(event) => {
						if (!containerRef.current?.contains(event.relatedTarget as Node | null)) {
							setOpen(false);
						}
					}}
					onKeyDown={handleKeyDown}
					placeholder="Buscar por nombre, usuario o correo…"
					className="pr-9 pl-9"
					aria-busy={isSearching}
				/>
				{isSearching ? (
					<Loader2
						className="text-muted-foreground absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin"
						aria-hidden="true"
					/>
				) : null}
			</div>
			{showResults ? (
				<ul
					id={listboxId}
					role="listbox"
					className="bg-card text-card-foreground absolute z-50 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border p-1 shadow-md"
				>
					{isSearching ? (
						<li
							className="text-muted-foreground flex items-center justify-center gap-2 px-2 py-3 text-xs"
							role="status"
						>
							<Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
							Buscando…
						</li>
					) : usersQuery.isError ? (
						<li className="text-destructive px-2 py-3 text-center text-xs" role="alert">
							No se pudieron cargar los usuarios.
						</li>
					) : results.length === 0 ? (
						<li className="text-muted-foreground px-2 py-3 text-center text-xs">
							No se encontraron usuarios
						</li>
					) : (
						results.map((user, index) => (
							<li key={user.user_id} role="option" aria-selected={index === activeIndex}>
								<button
									type="button"
									className={`hover:bg-accent flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left transition-colors ${
										index === activeIndex ? "bg-accent" : ""
									}`}
									onMouseEnter={() => setHighlighted(index)}
									onMouseDown={(event) => event.preventDefault()}
									onClick={() => selectUser(user)}
								>
									<span className="min-w-0">
										<span className="block truncate text-sm">{userDisplayName(user)}</span>
										<span className="text-muted-foreground block truncate text-xs">
											{user.email}
										</span>
									</span>
								</button>
							</li>
						))
					)}
				</ul>
			) : null}
			{trimmedQuery.length > 0 && trimmedQuery.length < MIN_SEARCH_LENGTH ? (
				<p className="text-muted-foreground mt-1 text-xs">
					Escribe al menos {MIN_SEARCH_LENGTH} caracteres para buscar.
				</p>
			) : null}
		</div>
	);
}
