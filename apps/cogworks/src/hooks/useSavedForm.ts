import { deepEqual, keepUnsaved } from "@/lib/utils";
import { type SetStateAction, useCallback, useEffect, useState } from "react";

/**
 * A form for settings that come from the API. When they load again, because
 * another action on the page changed something, the fields you've edited but not
 * saved keep your edits and the rest take the new values.
 *
 * @param id Whose settings these are. The form starts over when it changes.
 * @param loaded The settings from the API, memoized. Empty while there are none.
 */
export function useSavedForm<T extends object>(
	id: string,
	loaded: T | null | undefined,
	defaults: T,
) {
	const [state, setState] = useState({ id, form: loaded ?? defaults, saved: loaded ?? defaults });

	useEffect(() => {
		setState((prev) => {
			if (prev.id !== id) return { id, form: loaded ?? defaults, saved: loaded ?? defaults };
			if (!loaded) return prev;
			return { id, form: keepUnsaved(prev.form, prev.saved, loaded), saved: loaded };
		});
	}, [id, loaded, defaults]);

	const setForm = useCallback((next: SetStateAction<T>) => {
		setState((prev) => ({ ...prev, form: typeof next === "function" ? next(prev.form) : next }));
	}, []);

	/** Call with the values that were sent, once the API has saved them. */
	const markSaved = useCallback(
		(values: T) => setState((prev) => (prev.id === id ? { ...prev, saved: values } : prev)),
		[id],
	);

	const discard = useCallback(() => setState((prev) => ({ ...prev, form: prev.saved })), []);

	const { form, saved } = state;
	return { form, saved, isDirty: !deepEqual(form, saved), setForm, markSaved, discard };
}
