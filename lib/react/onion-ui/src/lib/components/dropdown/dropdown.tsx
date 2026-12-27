import { Check, ChevronRightIcon } from "lucide-react";
import {
	cloneElement,
	createContext,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import { cn } from "../../utils/style";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemGroup,
	ItemMedia,
	ItemSeparator,
	ItemTitle,
} from "../item/item";

const DropdownContext = createContext({
	open: false,
	setOpen: (_open: boolean) => {},
});

const DropdownRadioGroupContext = createContext({
	value: "",
	setValue: (_value: string) => {},
});

export function Dropdown({ children }: { children: React.ReactNode }) {
	const [open, setOpen] = useState(false);

	return (
		<DropdownContext.Provider value={{ open, setOpen }}>
			<div className="relative">{children}</div>
		</DropdownContext.Provider>
	);
}

export function DropdownTrigger({
	render,
}: {
	render: React.ReactElement<{ onClick?: () => void }>;
}) {
	const { open, setOpen } = useContext(DropdownContext);
	return cloneElement(render, { onClick: () => setOpen(!open) });
}

export function DropdownContent({
	children,
	align,
	...props
}: {
	children: React.ReactNode;
	align?: "start" | "center" | "end";
} & React.HTMLAttributes<HTMLDivElement>) {
	const { open } = useContext(DropdownContext);
	if (!open) return null;

	return (
		<div
			{...props}
			className={cn(
				"absolute left-0 mt-0.5 h-auto w-full rounded-md border border-neutral-700 bg-neutral-900 p-1.5 text-neutral-50",
				props.className,
			)}
		>
			{children}
		</div>
	);
}

export function DropdownItem({
	children,
	disabled,
	variant,
	icon,
}: {
	children: React.ReactNode;
	disabled?: boolean;
	variant?: "default" | "destructive";
	icon?: React.ReactElement<{ className?: string }>;
}) {
	const disabledClass = disabled
		? "opacity-50 cursor-not-allowed hover:bg-transparent hover:border-transparent"
		: "";

	const variantClass = variant === "destructive" ? "text-danger-500" : "";

	return (
		<Item
			size="xs"
			className={cn(
				"hover:border-brand-600 hover:bg-brand-900 w-full gap-2 bg-transparent px-2.5 py-1.5 text-neutral-50 hover:rounded-md hover:border-b",
				disabledClass,
				variantClass,
			)}
		>
			{icon && (
				<ItemMedia variant="icon">
					{cloneElement(icon, { className: "size-4" })}
				</ItemMedia>
			)}
			<ItemContent className="flex-row items-center gap-2">
				{children}
			</ItemContent>
		</Item>
	);
}

export function DropdownSeparator() {
	return <ItemSeparator />;
}

export function DropdownLabel({ children }: { children: React.ReactNode }) {
	return (
		<ItemTitle className="text-muted-foreground pointer-events-none w-full px-2.5 py-1.5 font-bold">
			{children}
		</ItemTitle>
	);
}

export function DropdownShortcut({ children }: { children: React.ReactNode }) {
	return (
		<ItemActions
			data-slot="dropdown-shortcut"
			className="text-muted-foreground ml-auto"
		>
			{children}
		</ItemActions>
	);
}

export function DropdownGroup({ children }: { children: React.ReactNode }) {
	return <ItemGroup>{children}</ItemGroup>;
}

export function DropdownSub({ children }: { children: React.ReactNode }) {
	return <div className="group/sub relative">{children}</div>;
}

export function DropdownSubTrigger({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<Item
			size="xs"
			className="hover:border-brand-600 hover:bg-brand-900 w-full justify-between bg-transparent px-2.5 py-1.5 hover:rounded-md hover:border-b"
		>
			<ItemContent className="flex-row items-center">{children}</ItemContent>
			<ItemActions>
				<ChevronRightIcon className="size-4" />
			</ItemActions>
		</Item>
	);
}

export function DropdownSubContent({
	children,
	...props
}: {
	children: React.ReactNode;
} & React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			{...props}
			className={cn(
				"min-w-32 rounded-md border border-neutral-700 bg-neutral-900 p-1.5 text-neutral-50",
				props.className,
			)}
		>
			{children}
		</div>
	);
}

export function DropdownPortal({ children }: { children: React.ReactNode }) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const portal = ref.current;
		const parent = portal?.parentElement;
		if (!portal || !parent) return;

		const flip = () => {
			const { right } = parent.getBoundingClientRect();
			portal.dataset.side =
				right + portal.offsetWidth > window.innerWidth ? "left" : "right";
		};

		parent.addEventListener("mouseenter", flip);
		return () => parent.removeEventListener("mouseenter", flip);
	}, []);

	return (
		<div
			ref={ref}
			data-side="right"
			className="pointer-events-none invisible absolute top-0 left-full z-50 group-hover/sub:pointer-events-auto group-hover/sub:visible data-[side=left]:right-full data-[side=left]:left-auto"
		>
			{children}
		</div>
	);
}

export function DropdownCheckboxGroup({
	children,
}: {
	children: React.ReactNode;
}) {
	return <ItemGroup>{children}</ItemGroup>;
}

export function DropdownCheckboxItem({
	children,
	disabled,
	checked,
	onCheckedChange,
	icon,
}: {
	children: React.ReactNode;
	disabled?: boolean;
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
	icon?: React.ReactElement<{ className?: string }>;
}) {
	const disabledClass = disabled
		? "opacity-50 cursor-not-allowed hover:bg-transparent hover:border-transparent"
		: "";

	return (
		<Item
			size="xs"
			render={<button type="button" onClick={() => onCheckedChange(checked)} />}
			className={cn(
				"hover:border-brand-600 hover:bg-brand-900 w-full justify-between bg-transparent px-2.5 py-1.5 text-neutral-50 hover:rounded-md hover:border-b",
				disabledClass,
			)}
		>
			<ItemContent className="flex-row items-center gap-2">
				{icon && (
					<ItemMedia variant="icon">
						{cloneElement(icon, { className: "size-4" })}
					</ItemMedia>
				)}
				{children}
			</ItemContent>
			{checked && (
				<ItemActions>
					<Check className="size-4" />
				</ItemActions>
			)}
		</Item>
	);
}

export function DropdownRadioGroup({
	children,
	value,
	onValueChange,
}: {
	children: React.ReactNode;
	value: string;
	onValueChange: (value: string) => void;
}) {
	return (
		<DropdownRadioGroupContext.Provider
			value={{ value: value, setValue: onValueChange }}
		>
			<ItemGroup>{children}</ItemGroup>
		</DropdownRadioGroupContext.Provider>
	);
}

export function DropdownRadioItem({
	children,
	disabled,
	value,
	icon,
}: {
	children: React.ReactNode;
	disabled?: boolean;
	value: string;
	icon?: React.ReactElement<{ className?: string }>;
}) {
	const { value: currentValue, setValue } = useContext(
		DropdownRadioGroupContext,
	);

	const disabledClass = disabled
		? "opacity-50 cursor-not-allowed hover:bg-transparent hover:border-transparent"
		: "";

	return (
		<Item
			size="xs"
			render={<button type="button" onClick={() => setValue(value)} />}
			className={cn(
				"hover:border-brand-600 hover:bg-brand-900 w-full justify-between bg-transparent px-2.5 py-1.5 text-neutral-50 hover:rounded-md hover:border-b",
				disabledClass,
			)}
		>
			<ItemContent className="flex-row items-center gap-2">
				{icon && (
					<ItemMedia variant="icon">
						{cloneElement(icon, { className: "size-4" })}
					</ItemMedia>
				)}
				{children}
			</ItemContent>
			{value === currentValue && (
				<ItemActions>
					<Check className="size-4" />
				</ItemActions>
			)}
		</Item>
	);
}
