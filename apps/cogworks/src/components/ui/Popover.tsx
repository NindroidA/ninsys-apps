import { cn } from "@ninsys/ui/lib";
import type { ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef, useState } from "react";

const GAP = 4;
const MARGIN = 8;

interface PopoverProps {
	/** The element the panel hangs on. */
	anchorRef: RefObject<HTMLElement | null>;
	/** Preferred side. The panel flips when it only fits on the other one. */
	side?: "bottom" | "top";
	/** "stretch" gives the panel the anchor's width. */
	align?: "stretch" | "start" | "center" | "end";
	className?: string;
	children: ReactNode;
}

/**
 * Move the panel to a spot in the window. It moves by the distance that is left,
 * so `top` and `left` end up as page coordinates in the top layer (the panel
 * scrolls with the page), and it also works in browsers without a top layer.
 */
function moveTo(panel: HTMLElement, top: number, left: number) {
	const now = panel.getBoundingClientRect();
	const y = top - now.top;
	const x = left - now.left;
	if (Math.abs(y) > 0.1) panel.style.top = `${Number.parseFloat(panel.style.top || "0") + y}px`;
	if (Math.abs(x) > 0.1) panel.style.left = `${Number.parseFloat(panel.style.left || "0") + x}px`;
}

/**
 * Panel for dropdowns, menus and pickers. Render it while it is open.
 *
 * It uses the browser's top layer, because cards have a backdrop filter: each
 * one is its own stacking context, so the next card covers a plain absolute
 * panel whatever its z-index is. The element stays where it is in the DOM, so
 * useClickOutside on the surrounding container keeps working.
 */
export function Popover({
	anchorRef,
	side: preferredSide = "bottom",
	align = "stretch",
	className,
	children,
}: PopoverProps) {
	const panelRef = useRef<HTMLDivElement>(null);
	const [isShown, setIsShown] = useState(false);

	// Show the panel before its content mounts: an autoFocus inside a hidden panel
	// does nothing. It starts at the top of the window, so that focus can't scroll
	// the page.
	useLayoutEffect(() => {
		const panel = panelRef.current;
		if (!panel) return;
		panel.showPopover?.();
		moveTo(panel, 0, 0);
		setIsShown(true);
		return () => panel.hidePopover?.();
	}, []);

	useLayoutEffect(() => {
		const panel = panelRef.current;
		if (!panel || !isShown) return;
		let side = preferredSide;
		let frame = 0;

		const place = () => {
			const anchor = anchorRef.current;
			if (!anchor) return;
			const a = anchor.getBoundingClientRect();
			const { clientWidth, clientHeight } = document.documentElement;
			if (align === "stretch") panel.style.width = `${a.width}px`;
			const { offsetWidth: width, offsetHeight: height } = panel;

			const above = a.top - GAP - height;
			const below = a.bottom + GAP;
			const fitsAbove = above >= MARGIN;
			const fitsBelow = below + height <= clientHeight - MARGIN;
			// Change sides only when it has to, or the panel jumps while you scroll
			if (side === "top" && !fitsAbove && fitsBelow) side = "bottom";
			else if (side === "bottom" && !fitsBelow && fitsAbove) side = "top";

			let top = side === "top" ? above : below;
			if (!fitsAbove && !fitsBelow) top = Math.max(MARGIN, clientHeight - MARGIN - height);
			let left = a.left;
			if (align === "end") left = a.right - width;
			if (align === "center") left = a.left + (a.width - width) / 2;
			left = Math.max(MARGIN, Math.min(left, clientWidth - width - MARGIN));

			// Anywhere but below the anchor, a list that gets shorter while you type
			// would pull its own search box down, so the panel keeps its height
			panel.style.minHeight = top === below ? "" : `${height}px`;
			moveTo(panel, top, left);
		};

		// Every frame while it is open: rows and banners above the anchor can move
		// it without any scroll or resize event
		const follow = () => {
			place();
			frame = requestAnimationFrame(follow);
		};
		follow();
		return () => cancelAnimationFrame(frame);
	}, [anchorRef, preferredSide, align, isShown]);

	return (
		<div
			ref={panelRef}
			popover="manual"
			className={cn(
				"absolute top-0 left-0 right-auto bottom-auto z-50 rounded-lg border border-border bg-popover text-foreground shadow-lg overflow-hidden",
				className,
			)}
		>
			{isShown && children}
		</div>
	);
}
