// Expands snippets in the Supabase SQL editor (Monaco) when you type a prefix and press Tab.
(() => {
  const TAG = "[SQL Snippets]";
  const snippets = window.__supabaseSqlSnippets || {};

  function focusedEditor() {
    const api = window.monaco && window.monaco.editor;
    if (!api || typeof api.getEditors !== "function") return null;
    return api.getEditors().find((e) => e.hasTextFocus()) || null;
  }

  // True when `col` (0-based, in `line`) is inside a '...' string or after a -- comment.
  // Line-based on purpose: $$ function bodies must still expand, and Monaco's SQL
  // tokenizer treats them as strings.
  function inStringOrComment(line, col) {
    let inStr = false;
    for (let i = 0; i < col; i++) {
      const c = line[i];
      if (c === "'") inStr = !inStr; // '' (an escaped quote) toggles twice: still correct
      else if (!inStr && c === "-" && line[i + 1] === "-") return true;
    }
    return inStr;
  }

  // The snippet prefix just before the cursor, or null when Tab should behave normally.
  function prefixAt(editor) {
    const sels = editor.getSelections();
    if (!sels || sels.length !== 1 || !sels[0].isEmpty()) return null; // selection or multi-cursor
    const ctrl = editor.getContribution("snippetController2");
    if (ctrl && typeof ctrl.isInSnippet === "function" && ctrl.isInSnippet()) return null; // Tab moves between stops

    const sel = sels[0];
    const line = editor.getModel().getLineContent(sel.startLineNumber);
    const before = line.slice(0, sel.startColumn - 1);
    const m = before.match(/(^|[^\w.$])(\w+)$/); // not after a dot (public.at) or a $ (\$1)
    if (!m) return null;
    const prefix = m[2];
    if (!Object.prototype.hasOwnProperty.call(snippets, prefix)) return null;
    if (inStringOrComment(line, before.length - prefix.length)) return null;
    return prefix;
  }

  function expand(editor, prefix, body) {
    const ctrl = editor.getContribution("snippetController2");
    if (!ctrl || typeof ctrl.insert !== "function") {
      console.warn(`${TAG} snippet controller not found; "${prefix}" left as typed`);
      return false;
    }
    editor.trigger(TAG, "hideSuggestWidget", null);
    // overwriteBefore replaces the prefix in the same edit as the insert, so one
    // Command Z undoes the whole expansion and the prefix comes back.
    ctrl.insert(body, { overwriteBefore: prefix.length, undoStopBefore: true, undoStopAfter: true });
    return true;
  }

  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey) return;
      if (!(e.target instanceof Element && e.target.closest(".monaco-editor"))) return;

      // No editor API: do nothing, so Tab keeps its normal meaning. (No clipboard
      // fallback: a "copied, press Command V" notice on screen reads as pasting.)
      const editor = focusedEditor();
      if (!editor) return;

      // Inside a snippet, Tab / Shift+Tab always move between its blanks. Monaco would
      // otherwise accept the open suggestion list instead (it opens while you type a
      // name like "private"), and the cursor would never leave the first blank.
      const ctrl = editor.getContribution("snippetController2");
      if (ctrl && typeof ctrl.isInSnippet === "function" && ctrl.isInSnippet()) {
        e.preventDefault();
        e.stopImmediatePropagation();
        editor.trigger(TAG, "hideSuggestWidget", null);
        if (e.shiftKey) ctrl.prev();
        else ctrl.next();
        return;
      }
      if (e.shiftKey) return;

      const prefix = prefixAt(editor);
      if (!prefix) return;

      e.preventDefault();
      e.stopImmediatePropagation();
      expand(editor, prefix, snippets[prefix].join("\n"));
    },
    true // capture phase: runs before Monaco handles Tab
  );

  console.info(
    `${TAG} loaded ${Object.keys(snippets).length} snippets; editor API ` +
      (window.monaco ? "available now" : "not loaded yet (checked again on each Tab)")
  );
})();
