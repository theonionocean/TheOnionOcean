import { ChevronDown, ChevronUp } from "lucide-react";
import type React from "react";
import { createContext, useContext, useState } from "react";
import { cn } from "../../utils/style";
import { Button } from "../button/button";
import { Field, FieldDescription, FieldLabel } from "../field/field";
import { Item, ItemContent, ItemGroup, ItemTitle } from "../item/item";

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
	setOpen: () => {},
	selectedItem: null,
	setSelectedItem: () => {},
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
	const { open, setOpen, label, required, errorMessage } =
		useContext(SelectContext);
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
						"border-brand-800 text-foreground hover:border-brand-700 focus:border-brand-700 focus:outline-ring relative flex h-9 w-full justify-between border-b-2 bg-transparent text-base hover:bg-transparent focus:outline-2 focus:outline-offset-2 active:mb-0 active:translate-y-0 disabled:cursor-not-allowed disabled:border-neutral-400 disabled:text-neutral-500",
						open && (errorMessage ? "border-danger-500" : "border-brand-700"),
						errorMessage && errorMessageClasses,
						className,
					)}
				>
					<span
						className={cn(
							"bg-background absolute top-0 left-3 -translate-y-1/2 px-1.5 text-sm font-bold after:content-['_*']",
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
				"border-brand-800 bg-popover text-popover-foreground absolute left-0 z-10 mt-2 h-auto w-full rounded-md border border-b-2 p-1.5",
				props.className,
			)}
		>
			{children}
		</div>
	);
}

export function SelectGroup({ children }: { children: React.ReactNode }) {
	return <ItemGroup>{children}</ItemGroup>;
}

export function SelectLabel({ children }: { children: React.ReactNode }) {
	return (
		<ItemTitle className="text-muted-foreground pointer-events-none w-full px-2.5 py-1.5 font-bold">
			{children}
		</ItemTitle>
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
		<Item
			size="xs"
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
				"text-popover-foreground hover:bg-primary hover:text-primary-foreground w-full cursor-pointer bg-transparent px-2.5 py-1.5 hover:rounded-md hover:shadow-[inset_0_-1px_0_var(--color-brand-600)]",
				disabledClass,
				variantClass,
			)}
		>
			<ItemContent>
				<ItemTitle className="font-normal">{value.label}</ItemTitle>
			</ItemContent>
		</Item>
	);
}
