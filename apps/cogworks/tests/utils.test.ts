import { describe, expect, test } from "bun:test";
import { keepUnsaved, withArchiveForum } from "../src/lib/utils";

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

describe("withArchiveForum", () => {
	const config = { channelId: "10" };

	test("adds the archive forum from the bot's separate row", () => {
		expect(withArchiveForum({ config, archivedConfig: { channelId: "30" } })).toEqual({
			channelId: "10",
			archiveForumId: "30",
		});
	});

	test("no row and an empty ID both mean no forum", () => {
		expect(withArchiveForum({ config, archivedConfig: null })?.archiveForumId).toBeNull();
		expect(
			withArchiveForum({ config, archivedConfig: { channelId: "" } })?.archiveForumId,
		).toBeNull();
	});

	test("stays null when the system isn't set up", () => {
		expect(withArchiveForum({ config: null, archivedConfig: null })).toBeNull();
	});
});
