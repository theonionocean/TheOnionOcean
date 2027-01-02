import {
	cloneElement,
	createContext,
	isValidElement,
	useCallback,
	useContext,
	useEffect,
	useId,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "../../utils/style";
import { Button } from "../button/button";

type TooltipSide = "top" | "right" | "bottom" | "left";
type TooltipAlign = "start" | "center" | "end";

type TooltipProviderContextValue = {
	delayDuration: number;
	skipDelayDuration: number;
	lastClosedAtRef: React.MutableRefObject<number>;
};

type TooltipContextValue = {
	open: boolean;
	contentId: string;
	triggerRef: React.RefObject<HTMLElement | null>;
	openTooltip: (immediate?: boolean) => void;
	closeTooltip: () => void;
	setHovered: (hovered: boolean) => void;
	setFocused: (focused: boolean) => void;
	dismissTooltip: () => void;
};

const TooltipProviderContext = createContext<TooltipProviderContextValue>({
	delayDuration: 0,
	skipDelayDuration: 300,
	lastClosedAtRef: { current: 0 },
});

const TooltipContext = createContext<TooltipContextValue | null>(null);

const oppositeSide: Record<TooltipSide, TooltipSide> = {
	top: "bottom",
	bottom: "top",
	left: "right",
	right: "left",
};

function useTooltipContext(component: string) {
	const context = useContext(TooltipContext);
	if (!context) {
		throw new Error(`${component} must be used within a Tooltip`);
	}
	return context;
}

function composeEventHandlers<E>(
	theirHandler: ((event: E) => void) | undefined,
	ourHandler: (event: E) => void,
) {
	return (event: E) => {
		theirHandler?.(event);
		ourHandler(event);
	};
}

type TooltipTriggerElementProps = {
	"aria-describedby"?: string;
	onPointerEnter?: React.PointerEventHandler;
	onPointerLeave?: React.PointerEventHandler;
	onFocus?: React.FocusEventHandler;
	onBlur?: React.FocusEventHandler;
	onPointerDown?: React.PointerEventHandler;
};

function placeTooltip({
	trigger,
	tooltip,
	side,
	align,
	sideOffset,
	alignOffset,
}: {
	trigger: DOMRect;
	tooltip: { width: number; height: number };
	side: TooltipSide;
	align: TooltipAlign;
	sideOffset: number;
	alignOffset: number;
}) {
	const padding = 8;
	const viewportWidth = window.innerWidth;
	const viewportHeight = window.innerHeight;

	const compute = (nextSide: TooltipSide) => {
		let top = 0;
		let left = 0;

		if (nextSide === "top" || nextSide === "bottom") {
			top =
				nextSide === "top"
					? trigger.top - tooltip.height - sideOffset
					: trigger.bottom + sideOffset;

			if (align === "start") left = trigger.left + alignOffset;
			else if (align === "end")
				left = trigger.right - tooltip.width - alignOffset;
			else
				left =
					trigger.left + trigger.width / 2 - tooltip.width / 2 + alignOffset;
		} else {
			left =
				nextSide === "left"
					? trigger.left - tooltip.width - sideOffset
					: trigger.right + sideOffset;

			if (align === "start") top = trigger.top + alignOffset;
			else if (align === "end")
				top = trigger.bottom - tooltip.height - alignOffset;
			else
				top =
					trigger.top + trigger.height / 2 - tooltip.height / 2 + alignOffset;
		}

		return { top, left };
	};

	const fits = (
		nextSide: TooltipSide,
		position: { top: number; left: number },
	) => {
		if (nextSide === "top") return position.top >= padding;
		if (nextSide === "bottom")
			return position.top + tooltip.height <= viewportHeight - padding;
		if (nextSide === "left") return position.left >= padding;
		return position.left + tooltip.width <= viewportWidth - padding;
	};

	let usedSide = side;
	let position = compute(side);
	const flipped = compute(oppositeSide[side]);

	if (!fits(side, position) && fits(oppositeSide[side], flipped)) {
		usedSide = oppositeSide[side];
		position = flipped;
	}

	return {
		side: usedSide,
		top: Math.min(
			Math.max(padding, position.top),
			viewportHeight - tooltip.height - padding,
		),
		left: Math.min(
			Math.max(padding, position.left),
			viewportWidth - tooltip.width - padding,
		),
	};
}

export function TooltipProvider({
	children,
	delayDuration = 0,
	skipDelayDuration = 300,
}: {
	children: React.ReactNode;
	delayDuration?: number;
	skipDelayDuration?: number;
}) {
	const lastClosedAtRef = useRef(0);
	const value = useMemo(
		() => ({ delayDuration, skipDelayDuration, lastClosedAtRef }),
		[delayDuration, skipDelayDuration],
	);

	return (
		<TooltipProviderContext.Provider value={value}>
			{children}
		</TooltipProviderContext.Provider>
	);
}

export function Tooltip({
	children,
	open: openProp,
	defaultOpen = false,
	onOpenChange,
	delayDuration,
}: {
	children: React.ReactNode;
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: (open: boolean) => void;
	delayDuration?: number;
}) {
	const provider = useContext(TooltipProviderContext);
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
	const isControlled = openProp !== undefined;
	const open = isControlled ? openProp : uncontrolledOpen;
	const triggerRef = useRef<HTMLElement | null>(null);
	const contentId = useId();
	const openTimeoutRef = useRef<number | null>(null);
	const hoveredRef = useRef(false);
	const focusedRef = useRef(false);
	const dismissedRef = useRef(false);
	const delay = delayDuration ?? provider.delayDuration;

	const clearOpenTimeout = useCallback(() => {
		if (openTimeoutRef.current != null) {
			window.clearTimeout(openTimeoutRef.current);
			openTimeoutRef.current = null;
		}
	}, []);

	const setOpen = useCallback(
		(nextOpen: boolean) => {
			if (!isControlled) setUncontrolledOpen(nextOpen);
			onOpenChange?.(nextOpen);
			if (!nextOpen) provider.lastClosedAtRef.current = Date.now();
		},
		[isControlled, onOpenChange, provider.lastClosedAtRef],
	);

	const closeTooltip = useCallback(() => {
		clearOpenTimeout();
		if (open) setOpen(false);
	}, [clearOpenTimeout, open, setOpen]);

	const openTooltip = useCallback(
		(immediate = false) => {
			clearOpenTimeout();
			if (open) return;

			const recentlyClosed =
				Date.now() - provider.lastClosedAtRef.current <
				provider.skipDelayDuration;
			const wait = immediate || recentlyClosed ? 0 : delay;

			if (wait <= 0) {
				setOpen(true);
				return;
			}

			openTimeoutRef.current = window.setTimeout(() => {
				openTimeoutRef.current = null;
				setOpen(true);
			}, wait);
		},
		[
			clearOpenTimeout,
			delay,
			open,
			provider.lastClosedAtRef,
			provider.skipDelayDuration,
			setOpen,
		],
	);

	const syncOpenState = useCallback(() => {
		if (dismissedRef.current) {
			closeTooltip();
			return;
		}

		if (hoveredRef.current || focusedRef.current) {
			openTooltip(focusedRef.current && !hoveredRef.current);
			return;
		}
		closeTooltip();
	}, [closeTooltip, openTooltip]);

	const setHovered = useCallback(
		(hovered: boolean) => {
			hoveredRef.current = hovered;
			if (!hovered) dismissedRef.current = false;
			syncOpenState();
		},
		[syncOpenState],
	);

	const dismissTooltip = useCallback(() => {
		dismissedRef.current = true;
		closeTooltip();
	}, [closeTooltip]);

	const setFocused = useCallback(
		(focused: boolean) => {
			focusedRef.current = focused;
			syncOpenState();
		},
		[syncOpenState],
	);

	useEffect(() => () => clearOpenTimeout(), [clearOpenTimeout]);

	useEffect(() => {
		if (!open) return;

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") closeTooltip();
		};

		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [closeTooltip, open]);

	const value = useMemo(
		() => ({
			open,
			contentId,
			triggerRef,
			openTooltip,
			closeTooltip,
			setHovered,
			setFocused,
			dismissTooltip,
		}),
		[
			closeTooltip,
			contentId,
			dismissTooltip,
			open,
			openTooltip,
			setFocused,
			setHovered,
		],
	);

	return (
		<TooltipContext.Provider value={value}>{children}</TooltipContext.Provider>
	);
}

export function TooltipTrigger({
	children,
	asChild = false,
	className,
	variant = "ghost",
	size = "default",
	...props
}: {
	children: React.ReactNode;
	asChild?: boolean;
	variant?: "primary" | "secondary" | "ghost" | "danger" | "disabled";
	size?:
		| "default"
		| "xs"
		| "icon-xs"
		| "sm"
		| "icon-sm"
		| "icon"
		| "lg"
		| "icon-lg";
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
	const {
		open,
		contentId,
		triggerRef,
		setHovered,
		setFocused,
		dismissTooltip,
	} = useTooltipContext("TooltipTrigger");

	const describedBy = open ? contentId : undefined;

	const handlePointerEnter = () => setHovered(true);
	const handlePointerLeave = () => setHovered(false);
	const handleFocus = () => setFocused(true);
	const handleBlur = (event: React.FocusEvent) => {
		if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
			setFocused(false);
		}
	};

	const child = children as React.ReactElement<TooltipTriggerElementProps>;
	const mergeOntoChild = isValidElement(children) || asChild;
	const trigger =
		mergeOntoChild && isValidElement(children) ? (
			cloneElement(child, {
				"aria-describedby": describedBy,
				onPointerEnter: composeEventHandlers(
					child.props.onPointerEnter,
					handlePointerEnter,
				),
				onPointerLeave: composeEventHandlers(
					child.props.onPointerLeave,
					handlePointerLeave,
				),
				onFocus: composeEventHandlers(child.props.onFocus, handleFocus),
				onBlur: composeEventHandlers(child.props.onBlur, handleBlur),
				onPointerDown: composeEventHandlers(
					child.props.onPointerDown,
					dismissTooltip,
				),
			})
		) : (
			<Button
				variant={variant}
				size={size}
				aria-describedby={describedBy}
				className={className}
				{...props}
				onPointerEnter={composeEventHandlers(
					props.onPointerEnter,
					handlePointerEnter,
				)}
				onPointerLeave={composeEventHandlers(
					props.onPointerLeave,
					handlePointerLeave,
				)}
				onFocus={composeEventHandlers(props.onFocus, handleFocus)}
				onBlur={composeEventHandlers(props.onBlur, handleBlur)}
				onPointerDown={composeEventHandlers(
					props.onPointerDown,
					dismissTooltip,
				)}
			>
				{children}
			</Button>
		);

	return (
		<span
			ref={(node) => {
				triggerRef.current = node;
			}}
			data-slot="tooltip-trigger"
			className={cn(
				"inline-flex w-fit",
				mergeOntoChild ? className : undefined,
			)}
		>
			{trigger}
		</span>
	);
}

export function TooltipContent({
	children,
	className,
	side = "top",
	sideOffset = 4,
	align = "center",
	alignOffset = 0,
	...props
}: {
	children: React.ReactNode;
	side?: TooltipSide;
	sideOffset?: number;
	align?: TooltipAlign;
	alignOffset?: number;
} & React.HTMLAttributes<HTMLDivElement>) {
	const { open, contentId, triggerRef } = useTooltipContext("TooltipContent");
	const contentRef = useRef<HTMLDivElement>(null);
	const [coords, setCoords] = useState<{
		top: number;
		left: number;
		side: TooltipSide;
	} | null>(null);

	const updatePosition = useCallback(() => {
		const trigger = triggerRef.current;
		const content = contentRef.current;
		if (!trigger || !content) return;

		setCoords(
			placeTooltip({
				trigger: trigger.getBoundingClientRect(),
				tooltip: {
					width: content.offsetWidth,
					height: content.offsetHeight,
				},
				side,
				align,
				sideOffset,
				alignOffset,
			}),
		);
	}, [align, alignOffset, side, sideOffset, triggerRef]);

	useLayoutEffect(() => {
		if (!open) {
			setCoords(null);
			return;
		}

		updatePosition();
		const frame = window.requestAnimationFrame(updatePosition);
		return () => window.cancelAnimationFrame(frame);
	}, [open, updatePosition]);

	useEffect(() => {
		if (!open) return;

		window.addEventListener("resize", updatePosition);
		window.addEventListener("scroll", updatePosition, true);
		return () => {
			window.removeEventListener("resize", updatePosition);
			window.removeEventListener("scroll", updatePosition, true);
		};
	}, [open, updatePosition]);

	if (!open || typeof document === "undefined") return null;

	const resolvedSide = coords?.side ?? side;

	return createPortal(
		<div
			ref={contentRef}
			id={contentId}
			role="tooltip"
			data-slot="tooltip-content"
			data-side={resolvedSide}
			data-state={open ? "open" : "closed"}
			{...props}
			className={cn(
				"bg-foreground text-background pointer-events-none fixed z-50 w-fit rounded-md px-3 py-1.5 text-xs text-balance",
				"origin-center transition-[opacity,transform] duration-150",
				coords ? "scale-100 opacity-100" : "scale-95 opacity-0",
				className,
			)}
			style={{
				top: coords?.top ?? 0,
				left: coords?.left ?? 0,
				...props.style,
			}}
		>
			{children}
			<span
				aria-hidden
				data-slot="tooltip-arrow"
				className={cn(
					"bg-foreground absolute size-2.5 rotate-45 rounded-xs",
					resolvedSide === "top" &&
						"bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2",
					resolvedSide === "bottom" &&
						"top-0 left-1/2 -translate-x-1/2 -translate-y-1/2",
					resolvedSide === "left" &&
						"top-1/2 right-0 translate-x-1/2 -translate-y-1/2",
					resolvedSide === "right" &&
						"top-1/2 left-0 -translate-x-1/2 -translate-y-1/2",
				)}
			/>
		</div>,
		document.body,
	);
}
