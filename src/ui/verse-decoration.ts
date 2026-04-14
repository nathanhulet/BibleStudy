/* eslint-disable import/no-extraneous-dependencies */
// @codemirror/* modules are provided by Obsidian at runtime (esbuild external)
import {
	Decoration,
	DecorationSet,
	EditorView,
	PluginSpec,
	PluginValue,
	ViewPlugin,
	ViewUpdate,
	WidgetType,
} from "@codemirror/view";
import { RangeSetBuilder } from "@codemirror/state";
/* eslint-enable import/no-extraneous-dependencies */
import { parseVerseRefs } from "../parser/verse-ref";

class VerseRefWidget extends WidgetType {
	constructor(readonly osisId: string) {
		super();
	}

	toDOM(): HTMLElement {
		const span = document.createElement("span");
		span.className = "bible-study-verse-indicator";
		span.textContent = "\u00B7";
		span.setAttribute("aria-hidden", "true");
		return span;
	}
}

class VerseDecorationPlugin implements PluginValue {
	decorations: DecorationSet;

	constructor(view: EditorView) {
		this.decorations = this.buildDecorations(view);
	}

	update(update: ViewUpdate): void {
		if (update.docChanged || update.viewportChanged) {
			this.decorations = this.buildDecorations(update.view);
		}
	}

	destroy(): void {
		// Nothing to clean up
	}

	private buildDecorations(view: EditorView): DecorationSet {
		const builder = new RangeSetBuilder<Decoration>();

		for (const { from, to } of view.visibleRanges) {
			const text = view.state.sliceDoc(from, to);
			const refs = parseVerseRefs(text);

			for (const ref of refs) {
				const start = from + ref.startIndex;
				const end = from + ref.endIndex;

				// Add a CSS class decoration to the matched range
				builder.add(
					start,
					end,
					Decoration.mark({
						class: "cm-bible-verse-ref",
						attributes: {
							title: ref.osisId,
						},
					}),
				);

				// Add a small indicator widget after the reference
				builder.add(
					end,
					end,
					Decoration.widget({
						widget: new VerseRefWidget(ref.osisId),
						side: 1,
					}),
				);
			}
		}

		return builder.finish();
	}
}

const pluginSpec: PluginSpec<VerseDecorationPlugin> = {
	decorations: (plugin) => plugin.decorations,
};

export const verseDecorationPlugin = ViewPlugin.fromClass(
	VerseDecorationPlugin,
	pluginSpec,
);
