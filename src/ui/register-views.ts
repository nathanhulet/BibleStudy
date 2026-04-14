import type BibleStudyPlugin from "../main";
import { VERSE_PANEL_VIEW_TYPE, VersePanelView } from "./verse-panel";
import { BIBLE_NAV_VIEW_TYPE, BibleNavView } from "./bible-nav";
import { CHAPTER_VIEW_TYPE, ChapterView } from "./chapter-view";

export function registerViews(plugin: BibleStudyPlugin): void {
	plugin.registerView(
		VERSE_PANEL_VIEW_TYPE,
		(leaf) => new VersePanelView(leaf, plugin),
	);

	plugin.registerView(
		BIBLE_NAV_VIEW_TYPE,
		(leaf) => new BibleNavView(leaf, plugin),
	);

	plugin.registerView(
		CHAPTER_VIEW_TYPE,
		(leaf) => new ChapterView(leaf, plugin),
	);
}
