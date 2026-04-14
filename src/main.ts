import { Plugin } from "obsidian";
import {
	BibleStudySettings,
	DEFAULT_SETTINGS,
	BibleStudySettingTab,
} from "./settings";
import { UserStore } from "./db/user-store";
import { initBibleDb, closeBibleDb } from "./db/bible-db";
import { registerCommands, activateVersePanel } from "./commands/index";
import { registerViews } from "./ui/register-views";
import { registerVersePostProcessor } from "./ui/verse-post-processor";
import { verseDecorationPlugin } from "./ui/verse-decoration";

export default class BibleStudyPlugin extends Plugin {
	settings: BibleStudySettings;
	userStore: UserStore;

	async onload() {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			(await this.loadData()) as Partial<BibleStudySettings>,
		);

		this.userStore = new UserStore(this);
		await this.userStore.load();
		await initBibleDb(this);

		registerViews(this);
		registerCommands(this);
		this.addSettingTab(new BibleStudySettingTab(this.app, this));
		registerVersePostProcessor(this);
		this.registerEditorExtension(verseDecorationPlugin);

		this.addRibbonIcon("book-open", "Open verse panel", () => {
			void activateVersePanel(this);
		});
	}

	onunload() {
		closeBibleDb();
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
