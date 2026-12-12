import { useEffect, useState } from "react";
import {
	ToastContext,
	type ToastPosition,
	type ToastType,
	type ToastVariant,
} from "./toast-context";
import { useToast } from "./use-toast";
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

	return (
		<div
			className={`fixed ${positionClass[position]} z-50 flex flex-col gap-2`}
		>
			{toasts.map((toast) => (
				<div
					key={toast.id}
					className={`bg-background flex min-w-72 justify-between gap-2 rounded-md border border-b-4 p-4 ${variantClass[variant]}`}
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
			))}
		</div>
	);
}
