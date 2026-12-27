import { CheckCircleIcon, CircleXIcon, Loader2Icon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../utils/style";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "../item/item";
import {
	ToastContext,
	type ToastPosition,
	type ToastType,
	type ToastVariant,
} from "./toast-context";
import { useToast } from "./use-toast";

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

	function updateToast(id: string, toast: Partial<ToastType>) {
		setToasts((prev) =>
			prev.map((item) => (item.id === id ? { ...item, ...toast } : item)),
		);
	}

	function removeToast(id: string) {
		setToasts((prev) => prev.filter((x) => x.id !== id));
	}

	async function promiseToast<T>(
		promise: Promise<T>,
		messages: {
			loading: string;
			success: string | ((data: T) => string);
			error: string | ((error: unknown) => string);
		},
	) {
		const id = Math.random().toString(36).substring(2, 15);
		const resolve = <V,>(message: string | ((value: V) => string), value: V) =>
			typeof message === "function" ? message(value) : message;

		addToast({
			id,
			title: messages.loading,
			description: "",
			variant: "loading",
			position,
			icon: <Loader2Icon className="size-4 animate-spin" />,
		});

		try {
			const data = await promise;
			updateToast(id, {
				title: resolve(messages.success, data),
				variant: "success",
				icon: <CheckCircleIcon className="size-4" />,
			});
			return data;
		} catch (error) {
			updateToast(id, {
				title: resolve(messages.error, error),
				variant: "error",
				icon: <CircleXIcon className="size-4" />,
			});
			throw error;
		}
	}

	return (
		<ToastContext.Provider
			value={{
				toasts,
				position,
				variant,
				addToast,
				removeToast,
				promiseToast,
				duration,
			}}
		>
			{children}
		</ToastContext.Provider>
	);
}

export function Toast() {
	const { toasts, position, duration, removeToast } = useToast();
	const timeoutsRef = useRef(new Map<string, number>());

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
		loading: "border-b-brand-500",
	};

	const iconClass = {
		success: "text-success-500",
		error: "text-danger-500",
		warning: "text-warning-500",
		info: "text-brand-500",
		loading: "text-brand-500",
	};

	useEffect(() => {
		const timeouts = timeoutsRef.current;
		const activeIds = new Set(toasts.map((toast) => toast.id));

		for (const [id, timeoutId] of timeouts) {
			if (!activeIds.has(id)) {
				window.clearTimeout(timeoutId);
				timeouts.delete(id);
			}
		}

		for (const toast of toasts) {
			if (toast.variant === "loading") {
				const existing = timeouts.get(toast.id);
				if (existing) {
					window.clearTimeout(existing);
					timeouts.delete(toast.id);
				}
				continue;
			}

			if (timeouts.has(toast.id)) continue;

			const timeoutId = window.setTimeout(() => {
				timeouts.delete(toast.id);
				removeToast(toast.id);
			}, duration ?? DEFAULT_DURATION);

			timeouts.set(toast.id, timeoutId);
		}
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
					<Item
						key={toast.id}
						variant="outline"
						className={cn(
							"min-w-72 justify-between gap-2 rounded-md border-b-4 p-4 transition-[transform,opacity]",
							variantClass[toast.variant],
							fromEnd > maxDepth
								? "pointer-events-none z-0 opacity-0"
								: depthClasses[depth],
							"group-hover:pointer-events-auto group-hover:z-auto group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100",
						)}
					>
						{toast.icon && (
							<ItemMedia variant="icon" className={iconClass[toast.variant]}>
								{toast.icon}
							</ItemMedia>
						)}
						<ItemContent className="gap-0">
							<ItemTitle className="text-xs">{toast.title}</ItemTitle>
							<ItemDescription className="line-clamp-none text-xs">
								{toast.description}
							</ItemDescription>
						</ItemContent>
						<ItemActions>
							<button
								type="button"
								className="cursor-pointer"
								onClick={() => removeToast(toast.id)}
							>
								<XIcon className="h-4 w-4" />
							</button>
						</ItemActions>
					</Item>
				);
			})}
		</div>
	);
}
