import { safeHtml } from "../../utils/safeHtml";
import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { STRAPI_URL } from "../../services/strapiService";

const CMS_URL = STRAPI_URL;

// ─── Color Picker Field ─────────────────────────────────────────────────────

export function ColorField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label?: string }) {
  const [text, setText] = useState(value || "#ffffff");

  useEffect(() => { setText(value || "#ffffff"); }, [value]);

  const toHex = (v: string) => {
    if (/^#[0-9a-fA-F]{6}$/.test(v)) return v;
    if (/^#[0-9a-fA-F]{3}$/.test(v)) return v;
    return null;
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <input
        type="color"
        value={toHex(text) || "#ffffff"}
        onChange={(e) => { setText(e.target.value); onChange(e.target.value); }}
        style={{ width: 36, height: 36, border: "1px solid #ddd", borderRadius: 6, cursor: "pointer", padding: 2, background: "#fff" }}
      />
      <input
        type="text"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (toHex(e.target.value)) onChange(e.target.value);
        }}
        onBlur={() => { if (toHex(text)) onChange(text); }}
        style={{ flex: 1, padding: "6px 10px", border: "1px solid #ddd", borderRadius: 6, fontSize: 13, fontFamily: "monospace" }}
        placeholder="#000000"
      />
    </div>
  );
}

// ─── Image Picker Field ─────────────────────────────────────────────────────

export function ImageField({ value, onChange, pdf = false }: { pdf?: boolean; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", close);
    setLoading(true);
    setError("");
    const timer = window.setTimeout(async () => {
      const query = new URLSearchParams({
        limit: "24", page: String(page), sort: "-createdAt", depth: "0",
        "where[mimeType][like]": pdf ? "application/pdf" : "image/",
      });
      if (search.trim()) {
        query.set("where[or][0][filename][like]", search.trim());
        query.set("where[or][1][alt][like]", search.trim());
      }
      try {
        const res = await fetch(CMS_URL + "/api/media?" + query, { signal: controller.signal });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!controller.signal.aborted) {
          setImages(data.docs || []);
          setPages(data.totalPages || 1);
        }
      } catch {
        if (!controller.signal.aborted) { setImages([]); setError("Cannot load the Media Library. Close and retry."); }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 200);
    return () => { controller.abort(); clearTimeout(timer); document.removeEventListener("keydown", close); };
  }, [open, search, page, pdf]);

  const handleOpen = () => { setSearch(""); setPage(1); setOpen(true); };

  const getUrl = (img: any) => {
    if (!img) return "";
    if (img.url?.startsWith("http")) return img.url;
    return `${CMS_URL}${img.url}`;
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const token = sessionStorage.getItem("dt_editor_token");
      const fd = new FormData();
      fd.append("file", file);
      fd.append("alt", file.name.replace(/\.[^.]+$/, ""));
      const res = await fetch(`${CMS_URL}/api/media`, {
        method: "POST",
        headers: token ? { Authorization: `JWT ${token}` } : {},
        body: fd,
      });
      if (res.ok) {
        const data = await res.json();
        const url = getUrl(data.doc);
        onChange(url);
        setOpen(false);
      } else throw new Error();
    } catch { setError("Upload failed. Check the image and your editor login, then try again."); }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div>
      {/* Preview */}
      {value && (
        <div style={{ marginBottom: 8, position: "relative", borderRadius: 8, overflow: "hidden", border: "1px solid #e5e7eb" }}>
          {pdf ? <p style={{overflowWrap:"anywhere"}}>{value.split("/").pop()}</p> : <img src={value} alt="" style={{ width: "100%", height: 120, objectFit: "contain", display: "block" }} />}
          <button
            onClick={() => onChange("")}
            style={{ position: "absolute", top: 4, right: 4, background: "rgba(0,0,0,0.6)", color: "#fff", border: "none", borderRadius: "50%", width: 22, height: 22, cursor: "pointer", fontSize: 12, lineHeight: "22px", textAlign: "center" }}
          >
            x
          </button>
        </div>
      )}

      <button
        onClick={handleOpen}
        style={{ width: "100%", padding: "10px 14px", background: "#f3f4f6", border: "1px dashed #d1d5db", borderRadius: 8, cursor: "pointer", fontSize: 13, color: "#6b7280", fontWeight: 500, transition: "all 0.15s" }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#ee3342"; e.currentTarget.style.color = "#ee3342"; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#d1d5db"; e.currentTarget.style.color = "#6b7280"; }}
      >
        {pdf ? "Choose or upload PDF" : "Browse Media Library"}
      </button>

      {/* Modal */}
      {open && createPortal(
        <div style={{ position: "fixed", inset: 0, zIndex: 99999, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setOpen(false)}>
          <div style={{ background: "#fff", borderRadius: 12, width: 600, maxWidth: "90vw", maxHeight: "80vh", display: "flex", flexDirection: "column", boxShadow: "0 24px 64px rgba(0,0,0,0.2)" }} onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #e5e7eb", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#111827" }}>Media Library</h3>
              <div style={{ display: "flex", gap: 8 }}>
                <input ref={fileRef} type="file" accept={pdf ? "application/pdf" : "image/png,image/jpeg,image/gif,image/webp"} onChange={handleUpload} style={{ display: "none" }} />
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  style={{ padding: "7px 16px", background: "#ee3342", color: "#fff", border: "none", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer" }}
                >
                  {uploading ? "Uploading..." : "Upload New"}
                </button>
                <button onClick={() => setOpen(false)} style={{ padding: "7px 12px", background: "#f3f4f6", border: "1px solid #e5e7eb", borderRadius: 6, fontSize: 13, cursor: "pointer" }}>Close</button>
              </div>
            </div>

            {/* Search */}
            <div style={{ padding: "12px 20px 8px" }}>
              <input
                type="text"
                placeholder={pdf ? "Search PDFs..." : "Search images..."}
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                style={{ width: "100%", padding: "8px 12px", border: "1px solid #e5e7eb", borderRadius: 6, fontSize: 13, boxSizing: "border-box" }}
              />
            </div>

            {error && <p role="alert" style={{color:"#a00",padding:"0 20px"}}>{error}</p>}
            <div style={{display:"flex",justifyContent:"space-between",padding:"8px 20px",color:"#334155"}}>
              <button type="button" disabled={loading || page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {page} of {pages}</span>
              <button type="button" disabled={loading || page >= pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
            {/* Grid */}
            <div style={{ flex: 1, overflowY: "auto", padding: "8px 20px 20px" }}>
              {loading ? (
                <div style={{ textAlign: "center", padding: 40, color: "#9ca3af" }}>Loading...</div>
              ) : images.length === 0 ? (
                <div style={{ textAlign: "center", padding: 40, color: "#9ca3af" }}>No files found</div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 10 }}>
                  {images.map((img) => {
                    const url = getUrl(img);
                    const isSelected = value === url;
                    return (
                      <button type="button" title={img.alt || img.filename}
                        key={img.id}
                        onClick={() => { onChange(url); setOpen(false); }}
                        style={{
                          cursor: "pointer", borderRadius: 8, overflow: "hidden",
                          border: isSelected ? "2px solid #ee3342" : "2px solid transparent",
                          boxShadow: isSelected ? "0 0 0 2px rgba(238,51,66,0.2)" : "0 1px 3px rgba(0,0,0,0.08)",
                          transition: "all 0.15s",
                        }}
                      >
                        {pdf ? <strong>PDF</strong> : <img src={url} alt={img.alt || img.filename || ""} style={{ width: "100%", height: 90, objectFit: "contain", display: "block" }} />}
                        <div style={{ padding: "4px 6px", fontSize: 10, color: "#6b7280", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {img.filename || img.alt || "Image"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>, document.body
      )}
    </div>
  );
}

// ─── Rich Text Editor Field ─────────────────────────────────────────────────

const TOOLBAR_BTN: React.CSSProperties = {
  background: "none", border: "1px solid #e5e7eb", borderRadius: 4, padding: "4px 8px",
  cursor: "pointer", fontSize: 13, color: "#374151", minWidth: 28, lineHeight: "18px",
  transition: "all 0.1s",
};

export function RichTextField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (editorRef.current && !initialized.current) {
      editorRef.current.innerHTML = safeHtml(value);
      initialized.current = true;
    }
  }, [value]);

  const exec = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val);
    editorRef.current?.focus();
    flush();
  };

  const flush = () => {
    if (editorRef.current) onChange(safeHtml(editorRef.current.innerHTML));
  };

  return (
    <div style={{ border: "1px solid #e5e7eb", borderRadius: 8, overflow: "hidden", background: "#fff" }}>
      {/* Toolbar */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 2, padding: "6px 8px", borderBottom: "1px solid #e5e7eb", background: "#fafbfc" }}>
        <button style={{ ...TOOLBAR_BTN, fontWeight: 700 }} onClick={() => exec("bold")} title="Bold">B</button>
        <button style={{ ...TOOLBAR_BTN, fontStyle: "italic" }} onClick={() => exec("italic")} title="Italic">I</button>
        <button style={{ ...TOOLBAR_BTN, textDecoration: "underline" }} onClick={() => exec("underline")} title="Underline">U</button>
        <button style={{ ...TOOLBAR_BTN, textDecoration: "line-through" }} onClick={() => exec("strikeThrough")} title="Strikethrough">S</button>
        <div style={{ width: 1, background: "#e5e7eb", margin: "0 4px" }} />
        <button style={TOOLBAR_BTN} onClick={() => exec("formatBlock", "h2")} title="Heading">H2</button>
        <button style={TOOLBAR_BTN} onClick={() => exec("formatBlock", "h3")} title="Subheading">H3</button>
        <button style={TOOLBAR_BTN} onClick={() => exec("formatBlock", "p")} title="Paragraph">P</button>
        <div style={{ width: 1, background: "#e5e7eb", margin: "0 4px" }} />
        <button style={TOOLBAR_BTN} onClick={() => exec("insertUnorderedList")} title="Bullet List">&#8226;</button>
        <button style={TOOLBAR_BTN} onClick={() => exec("insertOrderedList")} title="Numbered List">1.</button>
        <div style={{ width: 1, background: "#e5e7eb", margin: "0 4px" }} />
        <button style={TOOLBAR_BTN} onClick={() => exec("justifyLeft")} title="Align Left">&#8676;</button>
        <button style={TOOLBAR_BTN} onClick={() => exec("justifyCenter")} title="Align Center">&#8596;</button>
        <button style={TOOLBAR_BTN} onClick={() => exec("justifyRight")} title="Align Right">&#8677;</button>
        <div style={{ width: 1, background: "#e5e7eb", margin: "0 4px" }} />
        <div style={{ position: "relative" }}>
          <button
            style={{ ...TOOLBAR_BTN, color: "#ee3342" }}
            onClick={() => setShowColorPicker(!showColorPicker)}
            title="Text Color"
          >
            A
          </button>
          {showColorPicker && (
            <div style={{ position: "absolute", top: "100%", left: 0, zIndex: 10, background: "#fff", borderRadius: 8, boxShadow: "0 4px 16px rgba(0,0,0,0.15)", padding: 8, display: "flex", flexWrap: "wrap", gap: 4, width: 160 }}>
              {["#000000", "#333333", "#666666", "#999999", "#ee3342", "#003c75", "#c8a84b", "#16a34a", "#2563eb", "#9333ea", "#ea580c", "#0d9488", "#dc2626", "#ffffff"].map((c) => (
                <button
                  key={c}
                  onClick={() => { exec("foreColor", c); setShowColorPicker(false); }}
                  style={{ width: 24, height: 24, background: c, border: c === "#ffffff" ? "1px solid #ddd" : "none", borderRadius: 4, cursor: "pointer" }}
                />
              ))}
              <input
                type="color"
                onChange={(e) => { exec("foreColor", e.target.value); setShowColorPicker(false); }}
                style={{ width: "100%", height: 28, border: "none", cursor: "pointer", marginTop: 4 }}
                title="Custom color"
              />
            </div>
          )}
        </div>
        <button style={TOOLBAR_BTN} onClick={() => { const url = prompt("Enter link URL:"); if (url && /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(url)) exec("createLink", url); }} title="Insert Link">&#128279;</button>
        <button style={TOOLBAR_BTN} onClick={() => exec("removeFormat")} title="Clear Formatting">&#10006;</button>
      </div>

      {/* Editable area */}
      <div
        ref={editorRef}
        contentEditable
        onDrop={event => event.preventDefault()}
        onPaste={event => {
          event.preventDefault();
          const html = event.clipboardData.getData("text/html");
          if (html) exec("insertHTML", safeHtml(html));
          else exec("insertText", event.clipboardData.getData("text/plain"));
        }}
        onInput={flush}
        onBlur={flush}
        style={{
          minHeight: 140, padding: "12px 14px", outline: "none", fontSize: 14,
          lineHeight: 1.7, color: "#333", fontFamily: "inherit",
        }}
        suppressContentEditableWarning
      />
    </div>
  );
}
