import { App, PluginSettingTab, Setting } from "obsidian";
import type BibleStudyPlugin from "./main";

export interface BibleStudySettings {
	translation: string;
	verseNotesFolder: string;
	enabledCommentaries: string[];
}

export const DEFAULT_SETTINGS: BibleStudySettings = {
	translation: "WEB",
	verseNotesFolder: "Bible",
	enabledCommentaries: [],
};

export class BibleStudySettingTab extends PluginSettingTab {
	plugin: BibleStudyPlugin;

	constructor(app: App, plugin: BibleStudyPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl).setName("Bible").setHeading();

		new Setting(containerEl)
			.setName("Translation")
			// eslint-disable-next-line obsidianmd/ui/sentence-case
			.setDesc("Default Bible translation for verse text")
			.addDropdown((dropdown) =>
				dropdown
					// eslint-disable-next-line obsidianmd/ui/sentence-case
					.addOption("WEB", "World English Bible")
					// eslint-disable-next-line obsidianmd/ui/sentence-case
					.addOption("KJV", "King James Version")
					.setValue(this.plugin.settings.translation)
					.onChange(async (value) => {
						this.plugin.settings.translation = value;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl).setName("Storage").setHeading();

		new Setting(containerEl)
			.setName("Verse notes folder")
			.setDesc("Folder where verse note files are created")
			.addText((text) =>
				text
					.setPlaceholder("Bible")
					.setValue(this.plugin.settings.verseNotesFolder)
					.onChange(async (value) => {
						this.plugin.settings.verseNotesFolder =
							value || "Bible";
						await this.plugin.saveSettings();
					}),
			);
	}
}
