// Expands snippets in the Supabase SQL editor (Monaco) when you type a prefix and press Tab.
(() => {
  const TAG = "[SQL Snippets]";
  const snippets = window.__supabaseSqlSnippets || {};

  // Snippet syntax -> plain text, for when Monaco's snippet engine is unavailable.
  const toPlain = (s) =>
    s
      .replace(/\$\{\d+:([^}]*)\}/g, "$1")
      .replace(/\$\{\d+\}|\$\d+/g, "")
      .replace(/\\\$/g, "$");

  function focusedEditor() {
    const api = window.monaco && window.monaco.editor;
    if (!api || typeof api.getEditors !== "function") return null;
    return api.getEditors().find((e) => e.hasTextFocus()) || null;
  }

  function toast(msg) {
    const el = document.createElement("div");
    el.textContent = msg;
    Object.assign(el.style, {
      position: "fixed", bottom: "16px", right: "16px", zIndex: 2147483647,
      background: "#1c1c1c", color: "#ededed", border: "1px solid #3ecf8e",
      borderRadius: "6px", padding: "8px 12px", font: "12px system-ui, sans-serif",
      maxWidth: "360px", boxShadow: "0 4px 12px rgba(0,0,0,.4)",
    });
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }

  // Fallback only: remember what was typed since the last navigation key.
  let typed = "";

  function expand(editor, prefix, body) {
    const sel = editor.getSelection();
    const range = {
      startLineNumber: sel.startLineNumber,
      startColumn: sel.startColumn - prefix.length,
      endLineNumber: sel.startLineNumber,
      endColumn: sel.startColumn,
    };
    editor.trigger(TAG, "hideSuggestWidget", null);
    const ctrl = editor.getContribution("snippetController2");
    if (ctrl && typeof ctrl.insert === "function") {
      editor.executeEdits(TAG, [{ range, text: "" }]);
      ctrl.insert(body); // real tab stops
    } else {
      editor.executeEdits(TAG, [{ range, text: toPlain(body), forceMoveMarkers: true }]);
    }
    editor.pushUndoStop();
  }

  window.addEventListener(
    "keydown",
    (e) => {
      const inEditor = e.target instanceof Element && e.target.closest(".monaco-editor");
      if (!inEditor) return;

      if (e.key !== "Tab" || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) {
        // Keep the fallback buffer roughly in sync with the cursor.
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) typed = (typed + e.key).slice(-40);
        else if (e.key === "Backspace") typed = typed.slice(0, -1);
        else if (e.key !== "Shift") typed = "";
        return;
      }

      const editor = focusedEditor();
      let prefix;

      if (editor) {
        const sel = editor.getSelection();
        if (!sel || !sel.isEmpty()) return; // a placeholder is selected: let Tab move on
        const ctrl = editor.getContribution("snippetController2");
        if (ctrl && typeof ctrl.isInSnippet === "function" && ctrl.isInSnippet()) return;
        const line = editor.getModel().getLineContent(sel.startLineNumber);
        const m = line.slice(0, sel.startColumn - 1).match(/(?:^|[^\w])(\w+)$/);
        prefix = m && m[1];
      } else {
        const m = typed.match(/(?:^|[^\w])(\w+)$/);
        prefix = m && m[1];
      }

      if (!prefix || !Object.prototype.hasOwnProperty.call(snippets, prefix)) return;

      e.preventDefault();
      e.stopImmediatePropagation();
      const body = snippets[prefix].join("\n");

      if (editor) {
        expand(editor, prefix, body);
      } else {
        // Editor API not reachable: hand the text over via the clipboard instead.
        navigator.clipboard.writeText(toPlain(body)).then(
          () => toast(`"${prefix}" snippet copied. Delete "${prefix}" and press ⌘V. (Editor API not found.)`),
          () => toast(`Could not reach the editor or clipboard for "${prefix}".`)
        );
      }
      typed = "";
    },
    true // capture phase: runs before Monaco handles Tab
  );

  document.addEventListener("mousedown", () => { typed = ""; }, true);

  console.info(
    `${TAG} loaded ${Object.keys(snippets).length} snippets; editor API ` +
      (window.monaco ? "available now" : "not loaded yet (checked again on each Tab)")
  );
})();
