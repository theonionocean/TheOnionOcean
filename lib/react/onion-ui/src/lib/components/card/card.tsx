import { createContext, useContext } from "react";
import { cn } from "../../utils/style";
import {
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemFooter,
	ItemHeader,
	ItemTitle,
} from "../item/item";

type CardSize = "sm" | "md" | "lg" | "xl";

const CardContext = createContext<CardSize>("md");

const sizeClasses: Record<CardSize, string> = {
	sm: "p-4",
	md: "p-5",
	lg: "p-6",
	xl: "p-8",
};

const paddingBottomClasses: Record<CardSize, string> = {
	sm: "pb-4",
	md: "pb-5",
	lg: "pb-6",
	xl: "pb-8",
};

const paddingTopClasses: Record<CardSize, string> = {
	sm: "pt-4",
	md: "pt-5",
	lg: "pt-6",
	xl: "pt-8",
};

export function Card({
	children,
	size,
	...props
}: {
	children: React.ReactNode;
	size: CardSize;
} & React.HTMLAttributes<HTMLDivElement>) {
	return (
		<CardContext.Provider value={size}>
			<div
				{...props}
				className={cn(
					"border-brand-500 bg-background rounded-md border border-b-2",
					sizeClasses[size],
					props.className,
				)}
			>
				{children}
			</div>
		</CardContext.Provider>
	);
}

export function CardHeader({
	children,
	...props
}: { children: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
	const size = useContext(CardContext);

	return (
		<ItemHeader
			{...props}
			className={cn(
				"grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 border-b-2 border-dashed border-neutral-700 has-[>[data-slot=card-action]]:grid-cols-[1fr_auto]",
				paddingBottomClasses[size],
				props.className,
			)}
		>
			{children}
		</ItemHeader>
	);
}

export function CardTitle({
	children,
	...props
}: { children: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
	return (
		<ItemTitle
			{...props}
			className={cn(
				"line-clamp-none text-lg leading-none font-semibold tracking-tight",
				props.className,
			)}
		>
			{children}
		</ItemTitle>
	);
}

export function CardDescription({
	children,
	...props
}: { children: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
	return (
		<ItemDescription
			{...props}
			className={cn(
				"text-muted-foreground line-clamp-none text-sm",
				props.className,
			)}
		>
			{children}
		</ItemDescription>
	);
}

export function CardAction({
	children,
	...props
}: { children: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
	return (
		<ItemActions
			{...props}
			data-slot="card-action"
			className={cn(
				"col-start-2 row-span-2 row-start-1 self-start justify-self-end",
				props.className,
			)}
		>
			{children}
		</ItemActions>
	);
}

export function CardContent({
	children,
	...props
}: { children: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
	const size = useContext(CardContext);

	return (
		<ItemContent
			{...props}
			className={cn("flex-none", paddingTopClasses[size], props.className)}
		>
			{children}
		</ItemContent>
	);
}

export function CardFooter({
	children,
	...props
}: { children: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
	const size = useContext(CardContext);

	return (
		<ItemFooter
			{...props}
			className={cn(
				"mt-6 flex gap-2 border-t-2 border-dashed border-neutral-700",
				paddingTopClasses[size],
				props.className,
			)}
		>
			{children}
		</ItemFooter>
	);
}
