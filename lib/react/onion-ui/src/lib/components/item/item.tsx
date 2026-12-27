import { cloneElement, createContext, isValidElement, useContext } from "react";
import { cn } from "../../utils/style";

type ItemGroupVariant = "horizontal" | "vertical";
type ItemVariant = "default" | "outline" | "muted";
type ItemSize = "default" | "sm" | "xs";
type ItemMediaVariant = "default" | "icon" | "image";
type ItemOrientation = "horizontal" | "vertical";

type ItemRenderElement = React.ReactElement<{
	className?: string;
	children?: React.ReactNode;
}>;

const ItemContext = createContext<ItemSize>("default");

export function ItemGroup({
	variant = "vertical",
	children,
	className,
	...props
}: {
	variant?: ItemGroupVariant;
	children: React.ReactNode;
	className?: string;
} & React.HTMLAttributes<HTMLDivElement>) {
	const variantClasses = {
		horizontal: "flex w-full flex-row",
		vertical: "flex w-full flex-col",
	};

	return (
		<div
			data-slot="item-group"
			{...props}
			className={cn(variantClasses[variant], className)}
		>
			{children}
		</div>
	);
}

export function Item({
	variant = "default",
	size = "default",
	orientation = "horizontal",
	render,
	children,
	className,
	...props
}: {
	variant?: ItemVariant;
	size?: ItemSize;
	orientation?: ItemOrientation;
	render?: ItemRenderElement;
	children?: React.ReactNode;
	className?: string;
} & React.HTMLAttributes<HTMLElement>) {
	const variantClasses = {
		default: "bg-background",
		outline: "bg-background rounded border border-b-2 border-neutral-700",
		muted: "bg-muted rounded border border-b-2 border-neutral-700",
	};

	const sizeClasses = {
		default: "gap-2 p-2",
		sm: "gap-2 p-2",
		xs: "gap-1.5 p-1.5",
	};

	const orientationClasses = {
		horizontal: "flex-row items-center",
		vertical: "flex-col items-stretch",
	};

	const classes = cn(
		"group/item flex w-full flex-wrap text-sm [&_svg]:size-4",
		orientationClasses[orientation],
		"[a&]:hover:bg-muted [a&]:cursor-pointer [a&]:text-inherit [a&]:no-underline [a&]:transition-colors",
		variantClasses[variant],
		sizeClasses[size],
		className,
	);

	const itemProps = {
		...props,
		"data-slot": "item",
		"data-variant": variant,
		"data-size": size,
		"data-orientation": orientation,
		className: classes,
	};

	let item: React.ReactNode;

	if (render && isValidElement(render)) {
		const renderClassName =
			typeof render.props === "object" &&
			render.props !== null &&
			"className" in render.props
				? render.props.className
				: undefined;
		const renderChildren =
			typeof render.props === "object" &&
			render.props !== null &&
			"children" in render.props
				? render.props.children
				: undefined;

		item = cloneElement(render, {
			...itemProps,
			className: cn(classes, renderClassName),
			children: renderChildren ?? children,
		});
	} else {
		item = <div {...itemProps}>{children}</div>;
	}

	return <ItemContext.Provider value={size}>{item}</ItemContext.Provider>;
}

export function ItemSeparator({
	className,
	...props
}: React.HTMLAttributes<HTMLHRElement>) {
	return (
		<hr
			data-slot="item-separator"
			{...props}
			className={cn("h-px w-full border-0 bg-neutral-700", className)}
		/>
	);
}

export function ItemMedia({
	variant = "default",
	children,
	className,
	...props
}: {
	variant?: ItemMediaVariant;
	children: React.ReactNode;
	className?: string;
} & React.HTMLAttributes<HTMLDivElement>) {
	const size = useContext(ItemContext);

	const imageSizeClasses = {
		default: "size-10",
		sm: "size-8",
		xs: "size-7",
	};

	const variantClasses = {
		default: "bg-transparent",
		icon: "bg-transparent [&_svg:not([class*='size-'])]:size-4",
		image: cn(
			"overflow-hidden rounded [&_img]:size-full [&_img]:object-cover",
			imageSizeClasses[size],
		),
	};

	return (
		<div
			data-slot="item-media"
			data-variant={variant}
			{...props}
			className={cn(
				"flex shrink-0 items-center justify-center gap-2 [&_svg]:pointer-events-none",
				variantClasses[variant],
				className,
			)}
		>
			{children}
		</div>
	);
}

export function ItemContent({
	children,
	className,
	...props
}: {
	children: React.ReactNode;
	className?: string;
} & React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			data-slot="item-content"
			{...props}
			className={cn(
				"flex min-w-0 flex-1 flex-col text-sm",
				"[&+[data-slot=item-content]]:flex-none",
				className,
			)}
		>
			{children}
		</div>
	);
}

export function ItemTitle({
	children,
	className,
	...props
}: {
	children: React.ReactNode;
	className?: string;
} & React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			data-slot="item-title"
			{...props}
			className={cn(
				"line-clamp-1 flex w-fit items-center gap-2 leading-snug font-medium",
				className,
			)}
		>
			{children}
		</div>
	);
}

export function ItemDescription({
	children,
	className,
	...props
}: {
	children: React.ReactNode;
	className?: string;
} & React.HTMLAttributes<HTMLParagraphElement>) {
	return (
		<p
			data-slot="item-description"
			{...props}
			className={cn(
				"text-muted-foreground line-clamp-2 text-left leading-normal",
				className,
			)}
		>
			{children}
		</p>
	);
}

export function ItemActions({
	children,
	className,
	...props
}: {
	children: React.ReactNode;
	className?: string;
} & React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			data-slot="item-actions"
			{...props}
			className={cn("flex items-center gap-2", className)}
		>
			{children}
		</div>
	);
}

export function ItemHeader({
	children,
	className,
	...props
}: {
	children: React.ReactNode;
	className?: string;
} & React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			data-slot="item-header"
			{...props}
			className={cn(
				"flex basis-full items-center justify-between gap-2",
				className,
			)}
		>
			{children}
		</div>
	);
}

export function ItemFooter({
	children,
	className,
	...props
}: {
	children: React.ReactNode;
	className?: string;
} & React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			data-slot="item-footer"
			{...props}
			className={cn(
				"flex basis-full items-center justify-between gap-2",
				className,
			)}
		>
			{children}
		</div>
	);
}
