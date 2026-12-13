// Text editor for the El Charro site (works on index.html and photos.html).
// Only shows up when you open index.html from your own computer (not on the live website).
// Click "Edit text", click any words and type, then "Save". In Chrome or Edge it writes
// straight into index.html. In other browsers it downloads a new index.html for you to
// drop into the folder in place of the old one.
// This file must load BEFORE js/site.js.

(function () {
  const isLocal = location.protocol === "file:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (!isLocal) return;

  const EDITABLE = "h1, h2, h3, h4, p, li, figcaption, .button, .site-title, .nav a, .announcement, .infobar a, .infobar span";
  const PAGE = decodeURIComponent(location.pathname.split("/").pop() || "index.html");
  const SKIP = "form, dialog, script, noscript, .edit-ui";

  // 1. Tag every editable element, then keep an untouched copy of the page to save from.
  const targets = [...document.querySelectorAll(EDITABLE)].filter((el) =>
    !el.closest(SKIP) && !el.parentElement.closest(EDITABLE));
  targets.forEach((el, i) => { el.dataset.eid = String(i); });
  const pristine = document.documentElement.cloneNode(true);
  const original = new Map(targets.map((el) => [el, el.innerHTML]));

  // 2. Editor bar
  const css = document.createElement("style");
  css.className = "edit-ui";
  css.textContent = `
    .edit-ui-bar { position: fixed; left: 16px; bottom: 16px; z-index: 9999; display: flex; gap: 8px; align-items: center;
      font: 600 14px/1.2 system-ui, sans-serif; background: #222; color: #fff; padding: 8px; border-radius: 8px; box-shadow: 0 4px 18px rgba(0,0,0,.3); }
    .edit-ui-bar button { font: inherit; border: 0; border-radius: 6px; padding: 9px 14px; cursor: pointer; background: #444; color: #fff; }
    .edit-ui-bar .primary { background: #e8b33b; color: #222; }
    .edit-ui-bar .status { padding: 0 6px; color: #ccc; font-weight: 400; }
    body.is-editing [data-eid] { outline: 1px dashed rgba(176,48,42,.55); outline-offset: 3px; cursor: text; }
    body.is-editing [data-eid]:hover { outline: 2px solid #e8b33b; }
    body.is-editing [data-eid]:focus { outline: 2px solid #b0302a; background: rgba(232,179,59,.15); }
    body.is-editing .mobile-call { display: none; }
  `;
  document.head.append(css);

  const bar = document.createElement("div");
  bar.className = "edit-ui edit-ui-bar";
  bar.innerHTML = `
    <button type="button" class="primary" data-act="toggle">Edit text</button>
    <button type="button" data-act="save" hidden>Save</button>
    <button type="button" data-act="discard" hidden>Discard changes</button>
    <span class="status" aria-live="polite"></span>`;
  document.body.append(bar);
  const btn = (act) => bar.querySelector(`[data-act="${act}"]`);
  const status = bar.querySelector(".status");

  let editing = false;
  let dirty = false;

  function setEditing(on) {
    editing = on;
    document.body.classList.toggle("is-editing", on);
    targets.forEach((el) => {
      if (on) el.setAttribute("contenteditable", "plaintext-only");
      else el.removeAttribute("contenteditable");
      // Fallback for browsers without plaintext-only
      if (on && el.contentEditable !== "plaintext-only") el.setAttribute("contenteditable", "true");
    });
    btn("toggle").textContent = on ? "Done editing" : "Edit text";
    btn("save").hidden = !on && !dirty;
    btn("discard").hidden = !on && !dirty;
    status.textContent = on ? "Click any text to change it." : (dirty ? "Unsaved changes" : "");
  }

  // Keep edits clean: plain-text paste, no Enter (no stray line breaks / divs)
  document.addEventListener("paste", (e) => {
    if (!editing || !e.target.closest("[data-eid]")) return;
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData("text/plain").replace(/\s+/g, " ");
    document.execCommand("insertText", false, text);
  });
  document.addEventListener("keydown", (e) => {
    if (editing && e.key === "Enter" && e.target.closest("[data-eid]")) e.preventDefault();
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && (editing || dirty)) { e.preventDefault(); save(); }
  });
  document.addEventListener("input", (e) => {
    if (!e.target.closest("[data-eid]")) return;
    dirty = true;
    status.textContent = "Unsaved changes";
  });
  // Links and buttons shouldn't fire while you're typing in them
  document.addEventListener("click", (e) => {
    if (editing && !e.target.closest(".edit-ui") && e.target.closest("a, button")) e.preventDefault();
  }, true);
  window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  // 3. Build the new index.html from the untouched copy + your edits
  function buildHTML() {
    const doc = pristine.cloneNode(true);
    targets.forEach((el) => {
      if (el.innerHTML === original.get(el)) return;
      const twin = doc.querySelector(`[data-eid="${el.dataset.eid}"]`);
      if (!twin) return;
      // Copy the edited text but keep any links/bold already inside the element
      const clean = el.cloneNode(true);
      clean.querySelectorAll("div, br").forEach((n) => n.replaceWith(" "));
      clean.querySelectorAll("[style]").forEach((n) => n.removeAttribute("style"));
      twin.innerHTML = clean.innerHTML;
    });
    doc.querySelectorAll("[data-eid]").forEach((n) => n.removeAttribute("data-eid"));
    doc.querySelectorAll("[contenteditable]").forEach((n) => n.removeAttribute("contenteditable"));
    doc.querySelectorAll(".edit-ui").forEach((n) => n.remove());
    scrub(doc);
    return "<!DOCTYPE html>\n" + doc.outerHTML + "\n";
  }

  // Remove anything a browser extension or a live-preview tool slipped into the page
  function scrub(doc) {
    [...doc.attributes].forEach((a) => { if (a.name !== "lang") doc.removeAttribute(a.name); });
    const body = doc.querySelector("body");
    if (body) [...body.attributes].forEach((a) => body.removeAttribute(a.name));
    doc.querySelectorAll("*").forEach((el) => {
      if (el.tagName.includes("-")) { el.remove(); return; }
      if (el.tagName === "STYLE") { el.remove(); return; }
      if (el.tagName === "SCRIPT" && !el.src && el.type !== "application/ld+json") { el.remove(); return; }
      if (el.tagName === "SCRIPT" && el.src && !/js\/(site|editor)\.js$/.test(el.getAttribute("src"))) { el.remove(); return; }
      for (const a of [...el.attributes]) {
        if (/^(chrome|moz|safari-web)-extension:/.test(a.value)) { el.remove(); return; }
        if (/^data-(gr-|new-gr|lt-|darkreader)/.test(a.name)) el.removeAttribute(a.name);
      }
    });
    // Elements that ended up outside <head>/<body>
    [...doc.children].forEach((n) => { if (n.tagName !== "HEAD" && n.tagName !== "BODY") n.remove(); });
    const walker = (root) => [...root.childNodes].forEach((n) => {
      if (n.nodeType === 8 && /live-server/i.test(n.nodeValue)) n.remove();
      else if (n.nodeType === 1) walker(n);
    });
    walker(doc);
  }

  // Remember which file you picked, so later saves don't ask again
  const DB = "elcharro-editor";
  function idb(mode, fn) {
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB, 1);
        req.onupgradeneeded = () => req.result.createObjectStore("h");
        req.onsuccess = () => {
          try {
            const tx = req.result.transaction("h", mode);
            const r = fn(tx.objectStore("h"));
            tx.oncomplete = () => resolve(r && r.result);
            tx.onerror = tx.onabort = () => resolve(null);
          } catch (_) { resolve(null); }
        };
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    });
  }
  const getHandle = () => idb("readonly", (s) => s.get(PAGE));
  const putHandle = (h) => idb("readwrite", (s) => s.put(h, PAGE));

  async function save() {
    const html = buildHTML();
    if ("showSaveFilePicker" in window) {
      try {
        let handle = await getHandle();
        if (handle && (await handle.requestPermission({ mode: "readwrite" })) !== "granted") handle = null;
        if (!handle) {
          status.textContent = `Pick the ${PAGE} file in your wm folder…`;
          handle = await window.showSaveFilePicker({
            suggestedName: PAGE,
            types: [{ description: "Web page", accept: { "text/html": [".html"] } }]
          });
          await putHandle(handle);
        }
        const w = await handle.createWritable();
        await w.write(html);
        await w.close();
        markSaved(`Saved to ${handle.name} ✓`);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") { status.textContent = "Save cancelled"; return; }
        // fall through to download
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = PAGE;
    document.body.append(a);
    a.click();
    a.remove();
    markSaved(`Downloaded ${PAGE} — move it into your wm folder to replace the old one.`);
  }

  function markSaved(msg) {
    dirty = false;
    targets.forEach((el) => {
      original.set(el, el.innerHTML);
      const twin = pristine.querySelector(`[data-eid="${el.dataset.eid}"]`);
      if (twin) twin.innerHTML = el.innerHTML;
    });
    status.textContent = msg;
    if (!editing) { btn("save").hidden = true; btn("discard").hidden = true; }
  }

  bar.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "toggle") setEditing(!editing);
    if (act === "save") save();
    if (act === "discard" && confirm("Throw away the changes you haven't saved?")) { dirty = false; location.reload(); }
  });
})();
