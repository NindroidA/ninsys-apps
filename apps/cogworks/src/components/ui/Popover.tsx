import { cn } from "@ninsys/ui/lib";
import type { ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef } from "react";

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
 * Panel for dropdowns, menus and pickers. Render it while it is open.
 *
 * It uses the browser's top layer, because cards have a backdrop filter: each
 * one is its own stacking context, so the next card covers a plain absolute
 * panel whatever its z-index is. The element stays where it is in the DOM, so
 * useClickOutside on the surrounding container keeps working.
 */
export function Popover({
	anchorRef,
	side = "bottom",
	align = "stretch",
	className,
	children,
}: PopoverProps) {
	const panelRef = useRef<HTMLDivElement>(null);

	useLayoutEffect(() => {
		const panel = panelRef.current;
		const anchor = anchorRef.current;
		if (!panel || !anchor) return;

		const place = () => {
			const a = anchor.getBoundingClientRect();
			const { clientWidth, clientHeight } = document.documentElement;
			if (align === "stretch") panel.style.width = `${a.width}px`;
			const { offsetWidth: width, offsetHeight: height } = panel;

			const above = a.top - GAP - height;
			const below = a.bottom + GAP;
			const fitsAbove = above >= MARGIN;
			const fitsBelow = below + height <= clientHeight - MARGIN;
			let top = side === "top" ? above : below;
			if (side === "top" && !fitsAbove && fitsBelow) top = below;
			if (side === "bottom" && !fitsBelow && fitsAbove) top = above;
			if (!fitsAbove && !fitsBelow) top = Math.max(MARGIN, clientHeight - MARGIN - height);

			let left = a.left;
			if (align === "end") left = a.right - width;
			if (align === "center") left = a.left + (a.width - width) / 2;
			left = Math.max(MARGIN, Math.min(left, clientWidth - width - MARGIN));

			// Page coordinates, so the panel scrolls along with its anchor
			panel.style.top = `${top + window.scrollY}px`;
			panel.style.left = `${left + window.scrollX}px`;
		};

		const onScroll = (e: Event) => {
			if (!panel.contains(e.target as Node)) place();
		};

		panel.showPopover?.();
		place();

		const observer = new ResizeObserver(place);
		observer.observe(panel);
		observer.observe(anchor);
		window.addEventListener("resize", place);
		document.addEventListener("scroll", onScroll, true);
		return () => {
			observer.disconnect();
			window.removeEventListener("resize", place);
			document.removeEventListener("scroll", onScroll, true);
			panel.hidePopover?.();
		};
	}, [anchorRef, side, align]);

	return (
		<div
			ref={panelRef}
			popover="manual"
			className={cn(
				"absolute inset-auto z-50 rounded-lg border border-border bg-popover text-foreground shadow-lg overflow-hidden",
				className,
			)}
		>
			{children}
		</div>
	);
}
