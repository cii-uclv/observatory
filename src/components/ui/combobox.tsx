"use client";

import * as React from "react";

import { CheckIcon, ChevronsUpDown, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import { Input } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface ComboboxOption {
	value: string;
	label: string;
	description?: string;
}

export interface ComboboxProps {
	id?: string;
	value: string;
	onChange: (value: string) => void;
	options: ComboboxOption[];
	placeholder?: string;
	searchPlaceholder?: string;
	emptyMessage?: string;
	isLoading?: boolean;
	disabled?: boolean;
	clearable?: boolean;
	clearLabel?: string;
	searchValue?: string;
	onSearchChange?: (value: string) => void;
	size?: "sm" | "md";
	className?: string;
	"aria-label"?: string;
	"aria-labelledby"?: string;
}

const Combobox = React.forwardRef<HTMLButtonElement, ComboboxProps>(
	(
		{
			id,
			value,
			onChange,
			options,
			placeholder = "Seleccionar…",
			searchPlaceholder = "Buscar…",
			emptyMessage = "Sin resultados",
			isLoading = false,
			disabled = false,
			clearable = false,
			clearLabel = "Limpiar selección",
			searchValue,
			onSearchChange,
			size = "md",
			className,
			"aria-label": ariaLabel,
			"aria-labelledby": ariaLabelledBy,
		},
		ref
	) => {
		const [open, setOpen] = React.useState(false);
		const [internalQuery, setInternalQuery] = React.useState("");
		const [highlighted, setHighlighted] = React.useState(0);
		const inputRef = React.useRef<HTMLInputElement>(null);
		const listboxId = React.useId();

		const controlledSearch = onSearchChange !== undefined;
		const query = controlledSearch ? (searchValue ?? "") : internalQuery;

		const filteredOptions = React.useMemo(() => {
			if (controlledSearch) return options;
			const normalized = query.trim().toLowerCase();
			if (!normalized) return options;
			return options.filter(
				(option) =>
					option.label.toLowerCase().includes(normalized) ||
					option.description?.toLowerCase().includes(normalized)
			);
		}, [controlledSearch, options, query]);

		const selected = options.find((option) => option.value === value);

		React.useEffect(() => {
			setHighlighted(0);
		}, [query, open]);

		function updateQuery(next: string) {
			if (controlledSearch) {
				onSearchChange?.(next);
			} else {
				setInternalQuery(next);
			}
			setHighlighted(0);
		}

		function handleOpenChange(nextOpen: boolean) {
			setOpen(nextOpen);
			if (!nextOpen) {
				setInternalQuery("");
				onSearchChange?.("");
				setHighlighted(0);
			}
		}

		function selectOption(nextValue: string) {
			onChange(nextValue);
			handleOpenChange(false);
		}

		function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
			switch (event.key) {
				case "ArrowDown":
					event.preventDefault();
					setHighlighted((current) =>
						Math.min(current + 1, Math.max(filteredOptions.length - 1, 0))
					);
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
					setHighlighted(Math.max(filteredOptions.length - 1, 0));
					break;
				case "Enter": {
					event.preventDefault();
					const option = filteredOptions[highlighted];
					if (option) selectOption(option.value);
					break;
				}
				default:
					break;
			}
		}

		return (
			<Popover open={open} onOpenChange={handleOpenChange}>
				<PopoverTrigger asChild>
					<button
						ref={ref}
						id={id}
						type="button"
						role="combobox"
						aria-expanded={open}
						aria-haspopup="listbox"
						aria-controls={open ? listboxId : undefined}
						aria-label={ariaLabel}
						aria-labelledby={ariaLabelledBy}
						disabled={disabled}
						className={cn(
							"border-input bg-background/60 text-foreground hover:border-primary/40 focus-visible:border-primary/60 focus-visible:ring-ring/25 flex w-full items-center justify-between gap-2 rounded-md border text-left transition-[border-color,box-shadow,background-color] outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60",
							size === "sm" ? "h-8 px-2.5 text-xs" : "h-10 px-3 text-sm",
							className
						)}
					>
						<span className={cn("truncate", !selected && "text-muted-foreground/80")}>
							{selected ? selected.label : placeholder}
						</span>
						<ChevronsUpDown
							className="text-muted-foreground size-4 shrink-0 opacity-70"
							aria-hidden="true"
						/>
					</button>
				</PopoverTrigger>
				<PopoverContent
					align="start"
					sideOffset={6}
					className="w-[var(--radix-popover-trigger-width)] min-w-64 p-2"
					onOpenAutoFocus={(event) => {
						event.preventDefault();
						inputRef.current?.focus();
					}}
				>
					<Input
						ref={inputRef}
						inputSize="sm"
						value={query}
						onChange={(event) => updateQuery(event.target.value)}
						onKeyDown={handleInputKeyDown}
						placeholder={searchPlaceholder}
						aria-label={searchPlaceholder}
						role="combobox"
						aria-expanded="true"
						aria-controls={listboxId}
						aria-autocomplete="list"
					/>
					<ul id={listboxId} role="listbox" className="mt-2 max-h-64 space-y-0.5 overflow-y-auto">
						{clearable && value !== "" ? (
							<li role="option" aria-selected={false}>
								<button
									type="button"
									className="text-muted-foreground hover:bg-accent hover:text-foreground flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-xs transition-colors"
									onClick={() => selectOption("")}
								>
									<XIcon className="size-3.5" aria-hidden="true" />
									{clearLabel}
								</button>
							</li>
						) : null}
						{isLoading ? (
							<li className="text-muted-foreground px-2 py-3 text-center text-xs">Cargando…</li>
						) : filteredOptions.length === 0 ? (
							<li className="text-muted-foreground px-2 py-3 text-center text-xs">
								{emptyMessage}
							</li>
						) : (
							filteredOptions.map((option, index) => {
								const isSelected = option.value === value;
								const isHighlighted = index === highlighted;
								return (
									<li key={option.value || "__empty"} role="option" aria-selected={isSelected}>
										<button
											type="button"
											onMouseEnter={() => setHighlighted(index)}
											onClick={() => selectOption(option.value)}
											className={cn(
												"flex w-full items-start gap-2 rounded-sm px-2 py-1.5 text-left text-sm transition-colors",
												isHighlighted ? "bg-accent text-accent-foreground" : "text-foreground"
											)}
										>
											<CheckIcon
												className={cn(
													"mt-0.5 size-3.5 shrink-0",
													isSelected ? "text-primary opacity-100" : "opacity-0"
												)}
												aria-hidden="true"
											/>
											<span className="min-w-0">
												<span className="block truncate">{option.label}</span>
												{option.description ? (
													<span className="text-muted-foreground block truncate text-xs">
														{option.description}
													</span>
												) : null}
											</span>
										</button>
									</li>
								);
							})
						)}
					</ul>
				</PopoverContent>
			</Popover>
		);
	}
);
Combobox.displayName = "Combobox";

export { Combobox };
