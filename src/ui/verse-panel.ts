import { ItemView, TFile, WorkspaceLeaf, normalizePath } from "obsidian";
import type BibleStudyPlugin from "../main";
import { verseIdToDisplay, verseIdToFilename } from "../parser/verse-ref";
import { getVerseText, getCrossRefs, getCommentary } from "../db/bible-db";

export const VERSE_PANEL_VIEW_TYPE = "bible-study-verse-panel";

interface VersePanelState {
	osisId: string | null;
}

export class VersePanelView extends ItemView {
	private plugin: BibleStudyPlugin;
	private currentOsisId: string | null = null;

	constructor(leaf: WorkspaceLeaf, plugin: BibleStudyPlugin) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType(): string {
		return VERSE_PANEL_VIEW_TYPE;
	}

	getDisplayText(): string {
		if (this.currentOsisId) {
			return verseIdToDisplay(this.currentOsisId);
		}
		return "Verse panel";
	}

	getIcon(): string {
		return "book-open";
	}

	getState(): Record<string, unknown> {
		return { osisId: this.currentOsisId } as Record<string, unknown>;
	}

	async setState(
		state: unknown,
		result: { history: boolean },
	): Promise<void> {
		const s = state as VersePanelState;
		if (s?.osisId) {
			this.showVerse(s.osisId);
		}
		await super.setState(state, result);
	}

	async onOpen(): Promise<void> {
		if (!this.currentOsisId) {
			this.renderWelcome();
		}
	}

	showVerse(osisId: string): void {
		this.currentOsisId = osisId;
		const { contentEl } = this;
		contentEl.empty();

		const translation = this.plugin.settings.translation;
		const verse = getVerseText(osisId, translation);
		const crossRefs = getCrossRefs(osisId, translation);
		const commentaries = getCommentary(
			osisId,
			this.plugin.settings.enabledCommentaries,
		);

		// Header
		const header = contentEl.createDiv({ cls: "verse-panel-header" });
		header.createEl("h3", { text: verseIdToDisplay(osisId) });

		// Verse text
		const textSection = contentEl.createDiv({ cls: "verse-panel-text" });
		if (verse) {
			textSection.createEl("p", {
				text: verse.text,
				cls: "verse-text-content",
			});
			textSection.createEl("span", {
				text: verse.translation,
				cls: "verse-translation-badge",
			});
		} else {
			textSection.createEl("p", {
				text: "Verse text not available.",
				cls: "verse-text-empty",
			});
		}

		// Note button
		const noteSection = contentEl.createDiv({ cls: "verse-panel-notes" });
		const notePath = this.plugin.userStore.getNotePathForVerse(osisId);
		const existingFile = notePath
			? this.app.vault.getAbstractFileByPath(notePath)
			: null;
		const hasNote = existingFile instanceof TFile;

		const noteBtn = noteSection.createEl("button", {
			text: hasNote ? "Open note" : "Create note",
			cls: "verse-note-btn",
			attr: {
				"aria-label": hasNote
					? "Open verse note"
					: "Create verse note",
			},
		});
		noteBtn.addEventListener("click", () => {
			if (hasNote && existingFile instanceof TFile) {
				void this.app.workspace.getLeaf(false).openFile(existingFile);
			} else {
				void this.createVerseNote(osisId);
			}
		});

		// Cross-references
		if (crossRefs.length > 0) {
			const xrefSection = contentEl.createDiv({
				cls: "verse-panel-crossrefs",
			});
			xrefSection.createEl("h4", { text: "Cross-references" });
			const list = xrefSection.createEl("ul");

			for (const ref of crossRefs) {
				const li = list.createEl("li");
				const link = li.createEl("span", {
					text: `${ref.book} ${ref.chapter}:${ref.verse}`,
					cls: "cross-ref-link",
					attr: {
						tabindex: "0",
						"aria-label": `Go to ${ref.book} ${ref.chapter}:${ref.verse}`,
						role: "button",
					},
				});
				link.addEventListener("click", () => {
					this.showVerse(ref.id);
				});
				link.addEventListener("keydown", (e: KeyboardEvent) => {
					if (e.key === "Enter" || e.key === " ") {
						e.preventDefault();
						this.showVerse(ref.id);
					}
				});

				if (ref.text) {
					li.createEl("span", {
						text: ` \u2014 ${ref.text}`,
						cls: "cross-ref-text",
					});
				}
			}
		}

		// Commentary
		if (commentaries.length > 0) {
			const commSection = contentEl.createDiv({
				cls: "verse-panel-commentary",
			});
			commSection.createEl("h4", { text: "Commentary" });

			for (const comm of commentaries) {
				const block = commSection.createDiv({ cls: "commentary-block" });
				block.createEl("p", { text: comm.excerpt });
				const cite = comm.citation
					? `\u2014 ${comm.source}, ${comm.citation}`
					: `\u2014 ${comm.source}`;
				block.createEl("cite", { text: cite });
			}
		}

		// Trigger display text update
		this.app.workspace.requestSaveLayout();
	}

	private async createVerseNote(osisId: string): Promise<void> {
		const filename = verseIdToFilename(osisId);
		const folder = this.plugin.settings.verseNotesFolder;
		const fullPath = normalizePath(`${folder}/${filename}.md`);

		// Check if file already exists
		const existing = this.app.vault.getAbstractFileByPath(fullPath);
		if (existing instanceof TFile) {
			await this.app.workspace.getLeaf(false).openFile(existing);
			await this.plugin.userStore.registerNoteForVerse(osisId, fullPath);
			this.showVerse(osisId);
			return;
		}

		// Ensure folder exists
		if (!this.app.vault.getAbstractFileByPath(folder)) {
			await this.app.vault.createFolder(folder);
		}

		// Create file with frontmatter
		const displayName = verseIdToDisplay(osisId);
		const content = [
			"---",
			`verse: "${osisId}"`,
			"tags: [bible-study]",
			"---",
			"",
			`# ${displayName}`,
			"",
			"",
		].join("\n");

		const file = await this.app.vault.create(fullPath, content);
		await this.plugin.userStore.registerNoteForVerse(osisId, fullPath);
		await this.app.workspace.getLeaf(false).openFile(file);

		// Re-render panel to show "Open note" button
		this.showVerse(osisId);
	}

	private renderWelcome(): void {
		const { contentEl } = this;
		contentEl.empty();

		const welcome = contentEl.createDiv({ cls: "verse-panel-welcome" });
		// eslint-disable-next-line obsidianmd/ui/sentence-case
		welcome.createEl("h3", { text: "Bible Study" });
		welcome.createEl("p", {
			// eslint-disable-next-line obsidianmd/ui/sentence-case
			text: "Use the \"Look up verse\" command or click a verse reference in your notes to view it here.",
		});
	}
}
