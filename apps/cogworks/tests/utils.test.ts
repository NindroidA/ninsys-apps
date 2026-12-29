import { describe, expect, test } from "bun:test";
import { keepUnsaved } from "../src/lib/utils";

describe("keepUnsaved", () => {
	const saved = { name: "Ping roles", channelId: "10", tags: ["a"] };

	test("an edited field keeps its value, the others take the loaded ones", () => {
		const form = { ...saved, name: "New name" };
		const loaded = { name: "Changed elsewhere", channelId: "11", tags: ["a", "b"] };
		expect(keepUnsaved(form, saved, loaded)).toEqual({ ...loaded, name: "New name" });
	});

	test("without edits it's what was loaded", () => {
		const loaded = { name: "Trimmed", channelId: null, tags: [] };
		expect(keepUnsaved<object>({ ...saved, tags: ["a"] }, saved, loaded)).toEqual(loaded);
	});

	test("a cleared field counts as an edit", () => {
		const form = { ...saved, name: "" };
		expect(keepUnsaved(form, saved, { ...saved }).name).toBe("");
	});
});
