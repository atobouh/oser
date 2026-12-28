// CodeMirror, styled from the page's own colours so light and dark follow the system.
import { EditorState, StateEffect, StateField } from "@codemirror/state";
import { EditorView, Decoration, keymap, lineNumbers, highlightActiveLine, drawSelection } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { bracketMatching, indentOnInput, indentUnit, syntaxHighlighting, HighlightStyle } from "@codemirror/language";
import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { cpp, cppLanguage } from "@codemirror/lang-cpp";
import { tags as t, classHighlighter, highlightCode } from "@lezer/highlight";

const setLine = StateEffect.define();
const current = StateField.define({
  create: () => Decoration.none,
  update(marks, tr) {
    marks = marks.map(tr.changes);
    for (const e of tr.effects)
      if (e.is(setLine))
        marks = e.value && e.value <= tr.state.doc.lines ? Decoration.set([Decoration.line({ class: "cm-running" }).range(tr.state.doc.line(e.value).from)]) : Decoration.none;
    return marks;
  },
  provide: (f) => EditorView.decorations.from(f),
});

const colours = HighlightStyle.define([
  { tag: [t.keyword, t.modifier, t.controlKeyword], color: "var(--code-keyword)" },
  { tag: [t.string, t.character], color: "var(--code-string)" },
  { tag: [t.number, t.bool, t.null], color: "var(--code-number)" },
  { tag: [t.comment], color: "var(--muted)", fontStyle: "italic" },
  { tag: [t.typeName, t.standard(t.typeName)], color: "var(--code-type)" },
  { tag: [t.processingInstruction, t.macroName], color: "var(--muted)" },
]);

// A read-only program, coloured like the editor.
export function paint(code) {
  const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  let out = "";
  highlightCode(code, cppLanguage.parser.parse(code), classHighlighter,
    (text, classes) => (out += classes ? `<span class="${classes}">${escape(text)}</span>` : escape(text)),
    () => (out += "\n"));
  return out;
}

export function createEditor(parent, { doc, onChange, onRun, onCheck }) {
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: [
        keymap.of([
          { key: "Mod-Enter", run: () => (onRun(), true) },
          { key: "Shift-Mod-Enter", run: () => (onCheck(), true) },
        ]),
        lineNumbers(), history(), drawSelection(), highlightActiveLine(), bracketMatching(), closeBrackets(), indentOnInput(), current,
        indentUnit.of("    "), EditorState.tabSize.of(4), cpp(), syntaxHighlighting(colours),
        keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
        EditorView.updateListener.of((u) => u.docChanged && onChange(u.state.doc.toString())),
        EditorView.contentAttributes.of({ "aria-label": "Your code" }),
      ],
    }),
  });
  return {
    text: () => view.state.doc.toString(),
    destroy: () => view.destroy(),
    replace: (text) => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } }),
    mark(line) {
      const effects = [setLine.of(line)];
      if (line && line <= view.state.doc.lines) effects.push(EditorView.scrollIntoView(view.state.doc.line(line).from, { y: "nearest" }));
      view.dispatch({ effects });
    },
  };
}
