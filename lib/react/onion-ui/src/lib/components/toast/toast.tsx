import { useEffect, useState } from "react";
import {
	ToastContext,
	type ToastPosition,
	type ToastType,
	type ToastVariant,
} from "./toast-context";
import { useToast } from "./use-toast";
import { cn } from "../../utils/style";
import { XIcon } from "lucide-react";

const DEFAULT_DURATION = 3000;

export function ToastProvider({
	children,
	position = "bottom-center",
	variant = "success",
	duration = DEFAULT_DURATION,
}: {
	children: React.ReactNode;
	position?: ToastPosition;
	variant?: ToastVariant;
	duration?: number;
}) {
	const [toasts, setToasts] = useState<ToastType[]>([]);

	function addToast(toast: ToastType) {
		setToasts((prev) => [...prev, toast]);
	}

	function removeToast(id: string) {
		setToasts((prev) => prev.filter((x) => x.id !== id));
	}

	return (
		<ToastContext.Provider
			value={{
				toasts,
				position,
				variant,
				addToast,
				removeToast,
				duration,
			}}
		>
			{children}
		</ToastContext.Provider>
	);
}

export function Toast() {
	const { toasts, position, variant, duration, removeToast } = useToast();

	const positionClass = {
		"top-right": "top-4 right-4",
		"top-left": "top-4 left-4",
		"bottom-right": "bottom-4 right-4",
		"bottom-left": "bottom-4 left-4",
		"top-center": "top-4 left-1/2 -translate-x-1/2",
		"bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
	};

	const variantClass = {
		success: "border-b-success-500",
		error: "border-b-danger-500",
		warning: "border-b-warning-500",
		info: "border-b-brand-500",
	};

	const iconClass = {
		success: "text-success-500",
		error: "text-danger-500",
		warning: "text-warning-500",
		info: "text-brand-500",
	};

	useEffect(() => {
		toasts.forEach((toast) => {
			setTimeout(() => {
				removeToast(toast.id);
			}, duration ?? DEFAULT_DURATION);
		});
	}, [toasts, removeToast, duration]);

	const isTop = position.startsWith("top");
	const maxDepth = 3;

	const depthClasses = isTop
		? [
				"z-30 translate-y-0 scale-100 opacity-100",
				"pointer-events-none z-20 translate-y-2 scale-95 opacity-85",
				"pointer-events-none z-10 translate-y-4 scale-90 opacity-70",
			]
		: [
				"z-30 translate-y-0 scale-100 opacity-100",
				"pointer-events-none z-20 -translate-y-2 scale-95 opacity-85",
				"pointer-events-none z-10 -translate-y-4 scale-90 opacity-70",
			];

	return (
		<div
			className={cn(
				`fixed ${positionClass[position]} group z-50 min-w-72`,
				"grid *:col-start-1 *:row-start-1",
				isTop
					? "hover:flex hover:flex-col hover:gap-2"
					: "hover:flex hover:flex-col-reverse hover:gap-2",
			)}
		>
			{toasts.map((toast, index) => {
				const fromEnd = toasts.length - 1 - index;
				const depth = Math.min(fromEnd, maxDepth);

				return (
					<div
						key={toast.id}
						className={cn(
							"bg-background flex min-w-72 justify-between gap-2 rounded-md border border-b-4 p-4 transition-[transform,opacity]",
							variantClass[variant],
							fromEnd > maxDepth
								? "pointer-events-none z-0 opacity-0"
								: depthClasses[depth],
							"group-hover:pointer-events-auto group-hover:z-auto group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100",
						)}
					>
						<div className="flex items-center gap-2">
							{toast.icon && (
								<div className={iconClass[variant]}>{toast.icon}</div>
							)}
							<div className="inline-block">
								<div className="text-xs font-medium">{toast.title}</div>
								<div className="text-muted-foreground text-xs">
									{toast.description}
								</div>
							</div>
						</div>
						<button
							type="button"
							className="cursor-pointer"
							onClick={() => removeToast(toast.id)}
						>
							<XIcon className="h-4 w-4" />
						</button>
					</div>
				);
			})}
		</div>
	);
}
