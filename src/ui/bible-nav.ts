import { ItemView, WorkspaceLeaf } from "obsidian";
import type BibleStudyPlugin from "../main";
import { getBooks } from "../db/bible-db";
import { CHAPTER_VIEW_TYPE, ChapterView } from "./chapter-view";

export const BIBLE_NAV_VIEW_TYPE = "bible-study-nav";

interface BookInfo {
	book: string;
	bookNum: number;
	chapters: number;
}

export class BibleNavView extends ItemView {
	private plugin: BibleStudyPlugin;
	private books: BookInfo[] = [];

	constructor(leaf: WorkspaceLeaf, plugin: BibleStudyPlugin) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType(): string {
		return BIBLE_NAV_VIEW_TYPE;
	}

	getDisplayText(): string {
		return "Bible";
	}

	getIcon(): string {
		return "book";
	}

	async onOpen(): Promise<void> {
		this.books = getBooks(this.plugin.settings.translation);
		this.renderBookList();
	}

	private renderBookList(): void {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.addClass("bible-nav");

		// Old Testament
		const otBooks = this.books.filter((b) => b.bookNum <= 39);
		const ntBooks = this.books.filter((b) => b.bookNum > 39);

		if (otBooks.length > 0) {
			this.renderTestament(contentEl, "Old Testament", otBooks);
		}
		if (ntBooks.length > 0) {
			this.renderTestament(contentEl, "New Testament", ntBooks);
		}

		if (this.books.length === 0) {
			contentEl.createEl("p", {
				// eslint-disable-next-line obsidianmd/ui/sentence-case
				text: "No Bible data loaded. Build bible.db and reload.",
				cls: "bible-nav-empty",
			});
		}
	}

	private renderTestament(
		container: HTMLElement,
		label: string,
		books: BookInfo[],
	): void {
		const section = container.createDiv({ cls: "bible-nav-testament" });
		const header = section.createEl("h4", {
			text: label,
			cls: "bible-nav-testament-header",
		});
		header.setAttribute("role", "heading");

		const bookList = section.createDiv({ cls: "bible-nav-book-list" });

		for (const book of books) {
			this.renderBookItem(bookList, book);
		}
	}

	private renderBookItem(container: HTMLElement, book: BookInfo): void {
		const item = container.createDiv({ cls: "bible-nav-book" });
		const toggle = item.createEl("div", {
			cls: "bible-nav-book-name",
			attr: {
				tabindex: "0",
				role: "button",
				"aria-expanded": "false",
				"aria-label": `${book.book} — ${book.chapters} chapters`,
			},
		});

		// Note count indicator
		const noteCount = this.countNotesForBook(book.book);
		if (noteCount > 0) {
			toggle.createEl("span", {
				text: `${noteCount}`,
				cls: "bible-nav-note-count",
				attr: { "aria-label": `${noteCount} notes` },
			});
		}

		toggle.createEl("span", {
			text: book.book,
			cls: "bible-nav-book-label",
		});

		const chapterGrid = item.createDiv({
			cls: "bible-nav-chapters is-collapsed",
		});

		// Build chapter grid
		for (let ch = 1; ch <= book.chapters; ch++) {
			const btn = chapterGrid.createEl("button", {
				text: String(ch),
				cls: "bible-nav-chapter-btn",
				attr: {
					"aria-label": `${book.book} ${ch}`,
				},
			});

			btn.addEventListener("click", () => {
				void this.openChapter(book, ch);
			});
		}

		// Toggle expand/collapse
		const toggleHandler = () => {
			const isOpen = !chapterGrid.hasClass("is-collapsed");
			chapterGrid.toggleClass("is-collapsed", !isOpen);
			toggle.setAttribute("aria-expanded", isOpen ? "false" : "true");
			item.toggleClass("is-expanded", !isOpen);
		};

		toggle.addEventListener("click", toggleHandler);
		toggle.addEventListener("keydown", (e: KeyboardEvent) => {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				toggleHandler();
			}
		});
	}

	private async openChapter(
		book: BookInfo,
		chapter: number,
	): Promise<void> {
		const osisCode = this.getOsisCode(book.bookNum);
		if (!osisCode) return;

		// Reuse existing chapter view or create new one
		const existing =
			this.app.workspace.getLeavesOfType(CHAPTER_VIEW_TYPE);

		if (existing.length > 0) {
			const leaf = existing[0];
			if (leaf && leaf.view instanceof ChapterView) {
				leaf.view.showChapter(osisCode, chapter);
				await this.app.workspace.revealLeaf(leaf);
			}
		} else {
			const leaf = this.app.workspace.getLeaf(false);
			await leaf.setViewState({
				type: CHAPTER_VIEW_TYPE,
				active: true,
			});
			if (leaf.view instanceof ChapterView) {
				leaf.view.showChapter(osisCode, chapter);
			}
		}
	}

	private countNotesForBook(bookName: string): number {
		const notePaths = this.plugin.userStore.getAllNotePaths();
		let count = 0;
		for (const path of Object.values(notePaths)) {
			if (path.includes(bookName)) count++;
		}
		return count;
	}

	private getOsisCode(bookNum: number): string | null {
		return BOOK_NUM_TO_OSIS[bookNum] ?? null;
	}
}

const BOOK_NUM_TO_OSIS: Record<number, string> = {
	1: "GEN", 2: "EXO", 3: "LEV", 4: "NUM", 5: "DEU",
	6: "JOS", 7: "JDG", 8: "RUT", 9: "1SA", 10: "2SA",
	11: "1KI", 12: "2KI", 13: "1CH", 14: "2CH", 15: "EZR",
	16: "NEH", 17: "EST", 18: "JOB", 19: "PSA", 20: "PRO",
	21: "ECC", 22: "SNG", 23: "ISA", 24: "JER", 25: "LAM",
	26: "EZK", 27: "DAN", 28: "HOS", 29: "JOL", 30: "AMO",
	31: "OBA", 32: "JON", 33: "MIC", 34: "NAM", 35: "HAB",
	36: "ZEP", 37: "HAG", 38: "ZEC", 39: "MAL",
	40: "MAT", 41: "MRK", 42: "LUK", 43: "JHN", 44: "ACT",
	45: "ROM", 46: "1CO", 47: "2CO", 48: "GAL", 49: "EPH",
	50: "PHP", 51: "COL", 52: "1TH", 53: "2TH",
	54: "1TI", 55: "2TI", 56: "TIT", 57: "PHM", 58: "HEB",
	59: "JAS", 60: "1PE", 61: "2PE", 62: "1JN", 63: "2JN",
	64: "3JN", 65: "JUD", 66: "REV",
};
