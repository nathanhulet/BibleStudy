import type BibleStudyPlugin from "../main";
import {
	VERSE_PANEL_VIEW_TYPE,
	VersePanelView,
} from "../ui/verse-panel";
import { VerseLookupModal } from "../ui/verse-lookup-modal";
import { BIBLE_NAV_VIEW_TYPE } from "../ui/bible-nav";

export function registerCommands(plugin: BibleStudyPlugin): void {
	plugin.addCommand({
		id: "open-verse-panel",
		name: "Open verse panel",
		callback: () => {
			void activateVersePanel(plugin);
		},
	});

	plugin.addCommand({
		id: "look-up-verse",
		name: "Look up verse",
		callback: () => {
			new VerseLookupModal(plugin).open();
		},
	});

	plugin.addCommand({
		id: "open-bible-navigator",
		name: "Open bible navigator",
		callback: () => {
			void activateBibleNav(plugin);
		},
	});
}

export async function activateVersePanel(
	plugin: BibleStudyPlugin,
	osisId?: string,
): Promise<void> {
	const existing =
		plugin.app.workspace.getLeavesOfType(VERSE_PANEL_VIEW_TYPE);

	if (existing.length > 0) {
		const existingLeaf = existing[0];
		if (existingLeaf) {
			await plugin.app.workspace.revealLeaf(existingLeaf);
			if (osisId && existingLeaf.view instanceof VersePanelView) {
				existingLeaf.view.showVerse(osisId);
			}
		}
		return;
	}

	const leaf = plugin.app.workspace.getRightLeaf(false);
	if (leaf) {
		await leaf.setViewState({
			type: VERSE_PANEL_VIEW_TYPE,
			active: true,
		});
		await plugin.app.workspace.revealLeaf(leaf);
		if (osisId && leaf.view instanceof VersePanelView) {
			leaf.view.showVerse(osisId);
		}
	}
}

async function activateBibleNav(plugin: BibleStudyPlugin): Promise<void> {
	const existing =
		plugin.app.workspace.getLeavesOfType(BIBLE_NAV_VIEW_TYPE);

	if (existing.length > 0) {
		const leaf = existing[0];
		if (leaf) {
			await plugin.app.workspace.revealLeaf(leaf);
		}
		return;
	}

	const leaf = plugin.app.workspace.getLeftLeaf(false);
	if (leaf) {
		await leaf.setViewState({
			type: BIBLE_NAV_VIEW_TYPE,
			active: true,
		});
		await plugin.app.workspace.revealLeaf(leaf);
	}
}
