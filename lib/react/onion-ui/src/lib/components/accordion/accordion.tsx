import { Minus, Plus } from "lucide-react";
import { createContext, useContext, useState } from "react";
import { cn } from "../../utils/style";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "../item/item";

type AccordionContextType = {
	openValues: string[];
	toggle: (value: string) => void;
};

type AccordionItemContextType = {
	value: string;
	open: boolean;
};

const AccordionContext = createContext<AccordionContextType>({
	openValues: [],
	toggle: () => {},
});

const AccordionItemContext = createContext<AccordionItemContextType>({
	value: "",
	open: false,
});

function normalizeDefaultValue(defaultValue?: string | string[]) {
	if (defaultValue == null) return [];
	return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
}

export function Accordion({
	children,
	multiple = false,
	defaultValue,
	...props
}: {
	children: React.ReactNode;
	multiple?: boolean;
	defaultValue?: string | string[];
} & React.HTMLAttributes<HTMLDivElement>) {
	const [openValues, setOpenValues] = useState(() => {
		const initial = normalizeDefaultValue(defaultValue);
		return multiple ? initial : initial.slice(0, 1);
	});

	function toggle(value: string) {
		setOpenValues((current) => {
			const isOpen = current.includes(value);

			if (multiple) {
				return isOpen
					? current.filter((item) => item !== value)
					: [...current, value];
			}

			return isOpen ? [] : [value];
		});
	}

	return (
		<AccordionContext.Provider value={{ openValues, toggle }}>
			<div {...props}>{children}</div>
		</AccordionContext.Provider>
	);
}

export function AccordionItem({
	children,
	value,
	...props
}: {
	children: React.ReactNode;
	value: string;
} & React.HTMLAttributes<HTMLDivElement>) {
	const { openValues } = useContext(AccordionContext);
	const open = openValues.includes(value);

	return (
		<AccordionItemContext.Provider value={{ value, open }}>
			<div
				{...props}
				className={cn("rounded border border-neutral-800", props.className)}
			>
				{children}
			</div>
		</AccordionItemContext.Provider>
	);
}

export function AccordionTrigger({
	children,
	...props
}: { children: React.ReactNode } & React.HTMLAttributes<HTMLButtonElement>) {
	const { toggle } = useContext(AccordionContext);
	const { value, open } = useContext(AccordionItemContext);

	return (
		<Item
			render={<button type="button" onClick={() => toggle(value)} {...props} />}
			className={cn(
				"w-full justify-between rounded-none border-0 border-b-2 bg-transparent px-3.5 py-3 text-left font-semibold transition-colors duration-300 ease-in-out",
				open
					? "border-brand-600 bg-brand-900 text-brand-100 rounded-b"
					: "border-transparent bg-transparent",
				props.className,
			)}
		>
			<ItemContent>
				<ItemTitle className="font-semibold">{children}</ItemTitle>
			</ItemContent>
			<ItemActions>
				{open ? (
					<Minus className="fill-brand-100 ml-8 shrink-0" />
				) : (
					<Plus className="fill-brand-100 ml-8 shrink-0" />
				)}
			</ItemActions>
		</Item>
	);
}

export function AccordionContent({
	children,
	...props
}: {
	children: React.ReactNode;
} & React.HTMLAttributes<HTMLDivElement>) {
	const { open } = useContext(AccordionItemContext);

	return (
		<div
			{...props}
			className={cn(
				"grid overflow-hidden text-sm text-slate-600 transition-[grid-template-rows] duration-300 ease-in-out",
				open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
				props.className,
			)}
		>
			<div className="min-h-0 overflow-hidden">
				<ItemDescription className="line-clamp-none px-3.5 py-3 pb-3 text-slate-600">
					{children}
				</ItemDescription>
			</div>
		</div>
	);
}
