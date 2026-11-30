import type React from "react";
import { createContext, useContext, useState } from "react";
import { Button } from "../button/button";
import { cn } from "../../utils/style";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Field, FieldDescription, FieldLabel } from "../field/field";

type SelectItemType<TValue> = {
	label: string;
	value: TValue;
};

type SelectContextType<TValue = unknown> = {
	open: boolean;
	setOpen: (open: boolean) => void;
	selectedItem: SelectItemType<TValue> | null;
	setSelectedItem: (item: SelectItemType<TValue>) => void;
	items: SelectItemType<TValue>[];
	label: string;
	required: boolean;
	errorMessage: string | null;
};

const SelectContext = createContext<SelectContextType>({
	open: false,
	setOpen: () => { },
	selectedItem: null,
	setSelectedItem: () => { },
	items: [],
	label: "",
	required: false,
	errorMessage: null,
});

export function Select<TValue>({
	children,
	items,
	label,
	required,
	errorMessage,
	className,
}: {
	children: React.ReactNode;
	items: SelectItemType<TValue>[];
	label: string;
	required?: boolean;
	errorMessage?: string | null;
	className?: string;
}) {
	const [open, setOpen] = useState(false);
	const [selectedItem, setSelectedItem] =
		useState<SelectItemType<TValue> | null>(null);

	return (
		<SelectContext.Provider
			value={
				{
					open,
					setOpen,
					items,
					selectedItem,
					setSelectedItem,
					label,
					required,
					errorMessage,
				} as SelectContextType
			}
		>
			<div className={cn("relative w-full", className)}>{children}</div>
		</SelectContext.Provider>
	);
}

export function SelectTrigger({
	children,
	className,
	...props
}: {
	children: React.ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
	const { open, setOpen, label, required, errorMessage } = useContext(SelectContext);
	const errorMessageClasses =
		"text-danger-500 border-danger-500 hover:border-danger-500 focus:border-danger-500 focus:outline-danger-500";

	return (
		<Field orientation="vertical" className="w-full">
			<FieldLabel className="w-full">
				<Button
					role="combobox"
					variant="ghost"
					size="default"
					aria-expanded={open}
					onClick={() => setOpen(!open)}
					{...props}
					className={cn(
						"relative flex h-9 w-full justify-between border-brand-800 border-b-2 bg-transparent text-base text-foreground hover:border-brand-700 hover:bg-transparent focus:border-brand-700 focus:outline-2 focus:outline-offset-2 focus:outline-ring active:mb-0 active:translate-y-0 disabled:cursor-not-allowed disabled:border-neutral-400 disabled:text-neutral-500",
						open && (errorMessage ? "border-danger-500" : "border-brand-700"),
						errorMessage && errorMessageClasses,
						className,
					)}
				>
					<span
						className={cn(
							"absolute top-0 left-3 -translate-y-1/2 bg-background px-1.5 font-bold text-sm after:content-['_*']",
							required && "after:text-danger-500",
							errorMessage && errorMessageClasses,
						)}
					>
						{label}
					</span>
					{children}
					{open ? <ChevronUp /> : <ChevronDown />}
				</Button>
			</FieldLabel>
			{errorMessage && (
				<FieldDescription className={errorMessageClasses}>
					{errorMessage}
				</FieldDescription>
			)}
		</Field>
	);
}

export function SelectValue({ placeholder }: { placeholder?: string }) {
	const { selectedItem } = useContext(SelectContext);

	return <span>{selectedItem?.label ?? placeholder}</span>;
}

export function SelectContent({
	children,
	align,
	...props
}: {
	children: React.ReactNode;
	align?: "start" | "center" | "end";
} & React.HTMLAttributes<HTMLDivElement>) {
	const { open } = useContext(SelectContext);
	if (!open) return null;

	return (
		<div
			{...props}
			className={cn(
				"absolute z-10 left-0 mt-2 h-auto w-full rounded-md border border-brand-800 border-b-2 bg-popover p-1.5 text-popover-foreground",
				props.className,
			)}
		>
			{children}
		</div>
	);
}

export function SelectGroup({ children }: { children: React.ReactNode }) {
	return <div className="">{children}</div>;
}

export function SelectLabel({ children }: { children: React.ReactNode }) {
	return (
		<div className="pointer-events-none px-2.5 py-1.5 font-bold text-muted-foreground">
			{children}
		</div>
	);
}

export function SelectItem<TValue>({
	value,
	disabled,
	variant,
}: {
	value: SelectItemType<TValue>;
	disabled?: boolean;
	variant?: "default" | "destructive";
}) {
	const { setSelectedItem, setOpen, selectedItem } = useContext(SelectContext);

	const disabledClass = disabled
		? "opacity-50 cursor-not-allowed hover:bg-transparent hover:shadow-none"
		: "";

	const variantClass = variant === "destructive" ? "text-danger-500" : "";

	function onSelect() {
		if (disabled) return;
		setSelectedItem(value);
		setOpen(false);
	}

	return (
		<div
			role="option"
			aria-selected={selectedItem?.value === value.value}
			aria-disabled={disabled}
			tabIndex={disabled ? -1 : 0}
			onClick={onSelect}
			onKeyDown={(e) => {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					onSelect();
				}
			}}
			className={cn(
				"flex items-center gap-2 px-2.5 py-1.5 text-popover-foreground hover:rounded-md hover:bg-primary hover:text-primary-foreground hover:shadow-[inset_0_-1px_0_var(--color-brand-600)]",
				disabledClass,
				variantClass,
			)}
		>
			{value.label}
		</div>
	);
}
