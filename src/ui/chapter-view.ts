import { ItemView, WorkspaceLeaf } from "obsidian";
import type BibleStudyPlugin from "../main";
import { getChapterVerses } from "../db/bible-db";
import { verseIdToDisplay } from "../parser/verse-ref";
import { OSIS_TO_DISPLAY } from "../parser/book-data";
import { VersePanelView, VERSE_PANEL_VIEW_TYPE } from "./verse-panel";

export const CHAPTER_VIEW_TYPE = "bible-study-chapter";

interface ChapterViewState {
	bookOsis: string | null;
	chapter: number | null;
}

export class ChapterView extends ItemView {
	private plugin: BibleStudyPlugin;
	private bookOsis: string | null = null;
	private chapter: number | null = null;

	constructor(leaf: WorkspaceLeaf, plugin: BibleStudyPlugin) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType(): string {
		return CHAPTER_VIEW_TYPE;
	}

	getDisplayText(): string {
		if (this.bookOsis && this.chapter) {
			const bookName = OSIS_TO_DISPLAY[this.bookOsis] ?? this.bookOsis;
			return `${bookName} ${this.chapter}`;
		}
		return "Chapter";
	}

	getIcon(): string {
		return "book-open";
	}

	getState(): Record<string, unknown> {
		return {
			bookOsis: this.bookOsis,
			chapter: this.chapter,
		} as Record<string, unknown>;
	}

	async setState(
		state: unknown,
		result: { history: boolean },
	): Promise<void> {
		const s = state as ChapterViewState;
		if (s?.bookOsis && s?.chapter) {
			this.showChapter(s.bookOsis, s.chapter);
		}
		await super.setState(state, result);
	}

	async onOpen(): Promise<void> {
		if (!this.bookOsis) {
			this.renderEmpty();
		}
	}

	showChapter(bookOsis: string, chapter: number): void {
		this.bookOsis = bookOsis;
		this.chapter = chapter;

		const { contentEl } = this;
		contentEl.empty();
		contentEl.addClass("bible-chapter-view");

		const translation = this.plugin.settings.translation;
		const verses = getChapterVerses(bookOsis, chapter, translation);

		const bookName = OSIS_TO_DISPLAY[bookOsis] ?? bookOsis;

		// Header
		const header = contentEl.createDiv({ cls: "chapter-header" });
		header.createEl("h2", { text: `${bookName} ${chapter}` });

		// Navigation
		const nav = header.createDiv({ cls: "chapter-nav" });
		this.renderNavButton(nav, bookOsis, chapter - 1, "\u2190 Previous");
		this.renderNavButton(nav, bookOsis, chapter + 1, "Next \u2192");

		// Translation badge
		header.createEl("span", {
			text: translation,
			cls: "verse-translation-badge",
		});

		// Verse text
		if (verses.length === 0) {
			contentEl.createEl("p", {
				text: "No verses found for this chapter.",
				cls: "chapter-empty",
			});
			this.app.workspace.requestSaveLayout();
			return;
		}

		const body = contentEl.createDiv({ cls: "chapter-body" });

		for (const verse of verses) {
			const verseEl = body.createDiv({ cls: "chapter-verse" });

			const numEl = verseEl.createEl("span", {
				text: String(verse.verse),
				cls: "chapter-verse-num",
				attr: {
					tabindex: "0",
					role: "button",
					"aria-label": `${verseIdToDisplay(verse.id)} — click to view in panel`,
				},
			});

			numEl.addEventListener("click", () => {
				void this.showInPanel(verse.id);
			});
			numEl.addEventListener("keydown", (e: KeyboardEvent) => {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					void this.showInPanel(verse.id);
				}
			});

			verseEl.createEl("span", {
				text: verse.text,
				cls: "chapter-verse-text",
			});
		}

		this.app.workspace.requestSaveLayout();
	}

	private renderNavButton(
		container: HTMLElement,
		bookOsis: string,
		chapter: number,
		label: string,
	): void {
		if (chapter < 1) return;

		const translation = this.plugin.settings.translation;
		const test = getChapterVerses(bookOsis, chapter, translation);
		if (test.length === 0) return;

		const btn = container.createEl("button", {
			text: label,
			cls: "chapter-nav-btn",
			attr: { "aria-label": label },
		});
		btn.addEventListener("click", () => {
			this.showChapter(bookOsis, chapter);
		});
	}

	private async showInPanel(osisId: string): Promise<void> {
		const leaves =
			this.app.workspace.getLeavesOfType(VERSE_PANEL_VIEW_TYPE);

		if (leaves.length > 0) {
			const leaf = leaves[0];
			if (leaf && leaf.view instanceof VersePanelView) {
				await this.app.workspace.revealLeaf(leaf);
				leaf.view.showVerse(osisId);
			}
		} else {
			const leaf = this.app.workspace.getRightLeaf(false);
			if (leaf) {
				await leaf.setViewState({
					type: VERSE_PANEL_VIEW_TYPE,
					active: true,
				});
				await this.app.workspace.revealLeaf(leaf);
				if (leaf.view instanceof VersePanelView) {
					leaf.view.showVerse(osisId);
				}
			}
		}
	}

	private renderEmpty(): void {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.createDiv({ cls: "chapter-empty" }).createEl("p", {
			text: "Use the bible navigator to open a chapter.",
		});
	}
}
