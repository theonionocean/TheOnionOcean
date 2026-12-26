import { cloneElement, isValidElement } from "react";
import { cn } from "../../utils/style";
import { Button } from "../button/button";

type AttachmentState = "idle" | "uploading" | "processing" | "error" | "done";
type AttachmentSize = "default" | "sm" | "xs";

type AttachmentOrientation = "horizontal" | "vertical";

type AttachmentMediaVariant = "image" | "default";

export function AttachmentGroup({
	children,
	variant = "horizontal",
	...props
}: {
	children: React.ReactNode;
	variant?: AttachmentOrientation;
} & React.HTMLAttributes<HTMLDivElement>) {
	const classes = cn(
		"flex min-w-0 gap-2",
		variant === "horizontal"
			? "scroll-fade-x snap-x snap-mandatory flex-row overflow-x-auto overscroll-x-contain py-1 [&>*]:shrink-0 [&>*]:snap-start"
			: "scroll-fade flex-col overflow-y-auto overscroll-y-contain",
		props.className,
	);

	return (
		<div {...props} className={classes}>
			{children}
		</div>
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
	return (
		<div
			{...props}
			className={cn(
				"relative flex min-w-40 shrink-0 items-center gap-2 rounded border border-b-2 border-neutral-700 p-2",
				props.className,
			)}
		>
			{children}
		</div>
	);
}

export function AttachmentMedia({
	children,
	variant = "default",
}: {
	children: React.ReactNode;
	variant?: AttachmentMediaVariant;
}) {
	// TODO: Use size prop (useContext)
	const size = "default";

	const sizeClasses = {
		default: "size-10",
		sm: "size-8",
		xs: "size-7",
	};

	return (
		<div
			className={cn(
				"text-foreground bg-muted flex items-center justify-center rounded",
				sizeClasses[size],
			)}
		>
			{children}
		</div>
	);
}

export function AttachmentContent({ children }: { children: React.ReactNode }) {
	return <div className="flex flex-1 flex-col">{children}</div>;
}

export function AttachmentTitle({ children }: { children: React.ReactNode }) {
	// TODO: Use size prop (useContext)
	const size = "default";

	const sizeClasses = {
		default: "text-sm font-medium",
		sm: "text-xs",
		xs: "text-xs",
	};

	return <span className={cn(sizeClasses[size])}>{children}</span>;
}

export function AttachmentDescription({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<span className="text-muted-foreground mt-0.5 text-xs">{children}</span>
	);
}

export function AttachmentActions({ children }: { children: React.ReactNode }) {
	return (
		<div className="relative z-20 flex items-center gap-1">{children}</div>
	);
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
