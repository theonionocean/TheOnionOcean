import type React from "react";
import { cn } from "../../utils/style";

export function AspectRatio({
	children,
	ratio = 1,
	...props
}: {
	children: React.ReactNode;
	ratio?: number;
} & React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			{...props}
			className={cn("relative w-full", props.className)}
			style={{ aspectRatio: ratio, ...props.style }}
		>
			<div className="absolute inset-0 size-full *:size-full">{children}</div>
		</div>
	);
}
