import type { Plugin } from "obsidian";
import type { UserData } from "../types";
import { DEFAULT_USER_DATA } from "../types";

export class UserStore {
	private data: UserData;
	private plugin: Plugin;

	constructor(plugin: Plugin) {
		this.plugin = plugin;
		this.data = { ...DEFAULT_USER_DATA };
	}

	async load(): Promise<void> {
		const raw: unknown = await this.plugin.loadData();
		this.data = Object.assign(
			{},
			DEFAULT_USER_DATA,
			raw as Partial<UserData> | null,
		);
	}

	async save(): Promise<void> {
		await this.plugin.saveData(this.data);
	}

	getTranslation(): string {
		return this.data.translation;
	}

	getVerseNotesFolder(): string {
		return this.data.verseNotesFolder;
	}

	getNotePathForVerse(verseId: string): string | null {
		return this.data.notePaths[verseId] ?? null;
	}

	async registerNoteForVerse(verseId: string, path: string): Promise<void> {
		this.data.notePaths[verseId] = path;
		await this.save();
	}

	getAllNotePaths(): Record<string, string> {
		return { ...this.data.notePaths };
	}

	getBookmarks(): string[] {
		return [...this.data.bookmarks];
	}

	async addBookmark(verseId: string): Promise<void> {
		if (!this.data.bookmarks.includes(verseId)) {
			this.data.bookmarks.push(verseId);
			await this.save();
		}
	}

	async removeBookmark(verseId: string): Promise<void> {
		this.data.bookmarks = this.data.bookmarks.filter((b) => b !== verseId);
		await this.save();
	}
}
