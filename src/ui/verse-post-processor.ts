import type BibleStudyPlugin from "../main";
import { parseVerseRefs } from "../parser/verse-ref";
import { VersePanelView, VERSE_PANEL_VIEW_TYPE } from "./verse-panel";

export function registerVersePostProcessor(plugin: BibleStudyPlugin): void {
	plugin.registerMarkdownPostProcessor((element) => {
		processElement(element, plugin);
	});
}

function processElement(element: HTMLElement, plugin: BibleStudyPlugin): void {
	const walker = document.createTreeWalker(
		element,
		NodeFilter.SHOW_TEXT,
		null,
	);

	const textNodes: Text[] = [];
	let node: Node | null;
	while ((node = walker.nextNode()) !== null) {
		textNodes.push(node as Text);
	}

	for (const textNode of textNodes) {
		const text = textNode.textContent;
		if (!text) continue;

		const refs = parseVerseRefs(text);
		if (refs.length === 0) continue;

		const parent = textNode.parentNode;
		if (!parent) continue;

		// Skip if already inside a verse ref span
		if (
			parent instanceof HTMLElement &&
			parent.classList.contains("bible-study-verse-ref")
		) {
			continue;
		}

		const fragment = document.createDocumentFragment();
		let lastIndex = 0;

		for (const ref of refs) {
			// Text before the match
			if (ref.startIndex > lastIndex) {
				fragment.appendChild(
					document.createTextNode(
						text.slice(lastIndex, ref.startIndex),
					),
				);
			}

			// Clickable verse ref span
			const span = document.createElement("span");
			span.className = "bible-study-verse-ref";
			span.textContent = ref.raw;
			span.tabIndex = 0;
			span.setAttribute("role", "button");
			span.setAttribute(
				"aria-label",
				`Look up ${ref.book} ${ref.chapter}${ref.verse !== null ? ":" + String(ref.verse) : ""}`,
			);

			const osisId = ref.osisId;
			span.addEventListener("click", () => {
				void showVerseInPanel(plugin, osisId);
			});
			span.addEventListener("keydown", (e: KeyboardEvent) => {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					void showVerseInPanel(plugin, osisId);
				}
			});

			fragment.appendChild(span);
			lastIndex = ref.endIndex;
		}

		// Text after the last match
		if (lastIndex < text.length) {
			fragment.appendChild(
				document.createTextNode(text.slice(lastIndex)),
			);
		}

		parent.replaceChild(fragment, textNode);
	}
}

async function showVerseInPanel(
	plugin: BibleStudyPlugin,
	osisId: string,
): Promise<void> {
	const leaves = plugin.app.workspace.getLeavesOfType(VERSE_PANEL_VIEW_TYPE);

	if (leaves.length > 0) {
		const leaf = leaves[0];
		if (leaf && leaf.view instanceof VersePanelView) {
			await plugin.app.workspace.revealLeaf(leaf);
			leaf.view.showVerse(osisId);
			return;
		}
	}

	const leaf = plugin.app.workspace.getRightLeaf(false);
	if (leaf) {
		await leaf.setViewState({
			type: VERSE_PANEL_VIEW_TYPE,
			active: true,
		});
		await plugin.app.workspace.revealLeaf(leaf);
		if (leaf.view instanceof VersePanelView) {
			leaf.view.showVerse(osisId);
		}
	}
}
