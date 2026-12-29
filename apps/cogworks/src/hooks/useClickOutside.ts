import type { RefObject } from "react";
import { useEffect } from "react";

/** Calls onClose on Escape, and when a click or the keyboard focus goes outside `ref`. */
export function useClickOutside(
	ref: RefObject<HTMLElement | null>,
	onClose: () => void,
	enabled: boolean,
) {
	useEffect(() => {
		if (!enabled) return;
		function onMouseDown(e: MouseEvent) {
			if (ref.current && !ref.current.contains(e.target as Node)) onClose();
		}
		function onFocusIn(e: FocusEvent) {
			const container = ref.current;
			const target = e.target as Node;
			// Not when it goes to an element around the container: a click on plain text
			// in a menu does that, and in Safari so does a click on a button
			if (container && !container.contains(target) && !target.contains(container)) onClose();
		}
		function onKeyDown(e: KeyboardEvent) {
			if (e.key === "Escape") onClose();
		}
		document.addEventListener("mousedown", onMouseDown);
		document.addEventListener("focusin", onFocusIn);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.removeEventListener("mousedown", onMouseDown);
			document.removeEventListener("focusin", onFocusIn);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [ref, onClose, enabled]);
}
