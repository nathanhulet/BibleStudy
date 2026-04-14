import { Modal, Setting } from "obsidian";
import type BibleStudyPlugin from "../main";
import { parseVerseRef } from "../parser/verse-ref";
import { activateVersePanel } from "../commands/index";

export class VerseLookupModal extends Modal {
	private plugin: BibleStudyPlugin;
	private input = "";

	constructor(plugin: BibleStudyPlugin) {
		super(plugin.app);
		this.plugin = plugin;
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.createEl("h3", { text: "Look up verse" });

		new Setting(contentEl)
			.setName("Verse reference")
			// eslint-disable-next-line obsidianmd/ui/sentence-case
			.setDesc("e.g. John 3:16, Ps 23, 1 Cor 13:1-3")
			.addText((text) => {
				text.setPlaceholder("John 3:16").onChange((value) => {
					this.input = value;
				});
				text.inputEl.addEventListener("keydown", (e: KeyboardEvent) => {
					if (e.key === "Enter") {
						e.preventDefault();
						void this.submit();
					}
				});
				text.inputEl.focus();
			});

		new Setting(contentEl).addButton((btn) =>
			btn
				.setButtonText("Look up")
				.setCta()
				.onClick(() => this.submit()),
		);
	}

	onClose(): void {
		this.contentEl.empty();
	}

	private async submit(): Promise<void> {
		const ref = parseVerseRef(this.input);
		if (!ref) {
			this.contentEl.createEl("p", {
				text: "Could not parse verse reference.",
				cls: "verse-lookup-error",
			});
			return;
		}

		this.close();
		await activateVersePanel(this.plugin, ref.osisId);
	}
}
