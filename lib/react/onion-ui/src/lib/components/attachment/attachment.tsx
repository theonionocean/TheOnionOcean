import { cloneElement, createContext, isValidElement, useContext } from "react";
import { cn } from "../../utils/style";
import { Button } from "../button/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "../item/item";

type AttachmentState = "idle" | "uploading" | "processing" | "error" | "done";
type AttachmentSize = "default" | "sm" | "xs";

type AttachmentOrientation = "horizontal" | "vertical";

type AttachmentMediaVariant = "image" | "default";

type AttachmentContextType = {
	state: AttachmentState;
	size: AttachmentSize;
};

const AttachmentContext = createContext<AttachmentContextType>({
	state: "idle",
	size: "default",
});

export function AttachmentGroup({
	children,
	variant = "horizontal",
	...props
}: {
	children: React.ReactNode;
	variant?: AttachmentOrientation;
} & React.HTMLAttributes<HTMLDivElement>) {
	const classes = cn(
		"min-w-0 gap-2",
		variant === "horizontal"
			? "scroll-fade-x snap-x snap-mandatory flex-row overflow-x-auto overscroll-x-contain py-1 [&>*]:shrink-0 [&>*]:snap-start"
			: "scroll-fade flex-col overflow-y-auto overscroll-y-contain",
		props.className,
	);

	return (
		<ItemGroup variant={variant} {...props} className={classes}>
			{children}
		</ItemGroup>
	);
}

export function Attachment({
	children,
	orientation = "horizontal",
	state = "idle",
	size = "default",
	...props
}: {
	children: React.ReactNode;
	orientation?: AttachmentOrientation;
	state?: AttachmentState;
	size?: AttachmentSize;
} & React.HTMLAttributes<HTMLDivElement>) {
	const stateClasses = {
		idle: "bg-background",
		uploading: "bg-background",
		processing: "bg-background",
		error: "border-danger border-b-danger",
		done: "bg-background",
	};

	return (
		<AttachmentContext.Provider value={{ state, size }}>
			<Item
				variant="outline"
				size={size}
				orientation={orientation}
				{...props}
				className={cn(
					"relative w-auto min-w-40 shrink-0",
					stateClasses[state],
					props.className,
				)}
			>
				{children}
			</Item>
		</AttachmentContext.Provider>
	);
}

export function AttachmentMedia({
	children,
	variant = "default",
}: {
	children: React.ReactNode;
	variant?: AttachmentMediaVariant;
}) {
	const { size, state } = useContext(AttachmentContext);

	const sizeClasses = {
		default: "size-10",
		sm: "size-8",
		xs: "size-7",
	};

	const stateClasses = {
		idle: "bg-muted",
		uploading: "bg-muted",
		processing: "bg-muted",
		error: "bg-danger-100 text-danger",
		done: "bg-muted",
	};

	return (
		<ItemMedia
			variant={variant === "image" ? "image" : "icon"}
			className={cn(
				"text-foreground rounded",
				stateClasses[state],
				sizeClasses[size],
			)}
		>
			{children}
		</ItemMedia>
	);
}

export function AttachmentContent({ children }: { children: React.ReactNode }) {
	return <ItemContent className="gap-0">{children}</ItemContent>;
}

export function AttachmentTitle({ children }: { children: React.ReactNode }) {
	const { size } = useContext(AttachmentContext);

	const sizeClasses = {
		default: "text-sm font-medium",
		sm: "text-xs",
		xs: "text-xs",
	};

	return (
		<ItemTitle className={cn("line-clamp-none w-auto", sizeClasses[size])}>
			{children}
		</ItemTitle>
	);
}

export function AttachmentDescription({
	children,
}: {
	children: React.ReactNode;
}) {
	const { state } = useContext(AttachmentContext);
	const stateClasses = {
		idle: "text-muted-foreground",
		uploading: "text-muted-foreground",
		processing: "text-muted-foreground",
		error: "text-danger",
		done: "text-muted-foreground",
	};

	return (
		<ItemDescription
			className={cn("mt-0.5 line-clamp-none text-xs", stateClasses[state])}
		>
			{children}
		</ItemDescription>
	);
}

export function AttachmentActions({ children }: { children: React.ReactNode }) {
	return <ItemActions className="relative z-20 gap-1">{children}</ItemActions>;
}

export function AttachmentAction({
	children,
	...props
}: {
	children: React.ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
	return (
		<Button variant="ghost" size="icon-xs" {...props}>
			{children}
		</Button>
	);
}

export function AttachmentTrigger({
	render,
	className,
	type,
	...props
}: {
	render?: React.ReactElement<{ className?: string }>;
	className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
	const classes = cn(
		"absolute inset-0 z-10 cursor-pointer outline-none",
		className,
	);

	if (render && isValidElement(render)) {
		const renderClassName =
			typeof render.props === "object" &&
			render.props !== null &&
			"className" in render.props
				? (render.props as { className?: string }).className
				: undefined;

		return cloneElement(render, {
			...props,
			className: cn(classes, renderClassName),
		});
	}

	return <button type={type ?? "button"} className={classes} {...props} />;
}
