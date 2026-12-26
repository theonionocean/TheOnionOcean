import { cn } from "../../utils/style";
import { Button } from "../button/button";

type AttachmentState = "idle" | "uploading" | "processing" | "error" | "done";
type AttachmentSize = "default" | "sm" | "xs";

type AttachmentOrientation = "horizontal" | "vertical";

type AttachmentMediaVariant = "image" | "default";

export function AttachmentGroup({
	children,
	...props
}: { children: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div {...props} className={cn("flex flex-col gap-2", props.className)}>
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
				"flex min-w-40 items-center gap-2 rounded border border-b-2 border-neutral-700 p-2",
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
	return <div className="flex items-center gap-1">{children}</div>;
}

export function AttachmentAction({ children }: { children: React.ReactNode }) {
	return (
		<Button variant="ghost" size="icon-xs">
			{children}
		</Button>
	);
}

export function AttachmentTrigger({ render }: { render: React.ReactNode }) {
	return <div>{render}</div>;
}
