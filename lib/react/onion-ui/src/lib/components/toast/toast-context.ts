import { createContext } from "react";

export type ToastVariant =
	| "success"
	| "error"
	| "warning"
	| "info"
	| "loading";
export type ToastPosition =
	| "top-right"
	| "top-left"
	| "bottom-right"
	| "bottom-left"
	| "top-center"
	| "bottom-center";

export type ToastType = {
	id: string;
	title: string;
	description: string;
	variant: ToastVariant;
	position: ToastPosition;
	icon?: React.ReactNode;
};

export type ToastContextType = {
	toasts: ToastType[];
	position: ToastPosition;
	variant: ToastVariant;
	duration?: number;
	addToast: (toast: ToastType) => void;
	removeToast: (id: string) => void;
	promiseToast: <T>(
		promise: Promise<T>,
		messages: {
			loading: string;
			success: string | ((data: T) => string);
			error: string | ((error: unknown) => string);
		},
	) => Promise<T>;
};

export const ToastContext = createContext<ToastContextType>({
	toasts: [],
	position: "top-right",
	variant: "success",
	addToast: () => {},
	removeToast: () => {},
	promiseToast: () => Promise.reject(new Error("ToastProvider missing")),
});
