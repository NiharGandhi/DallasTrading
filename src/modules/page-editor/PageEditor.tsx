import React, { useEffect, useState, useCallback } from "react";
import { LayoutPreview, PreviewButton } from "./LayoutPreview";
import { pageLayout } from "./pageLayouts";
import { Puck } from "@measured/puck";
import "@measured/puck/puck.css";
import { useParams, useNavigate } from "react-router-dom";
import { puckConfig } from "./puck.config";
import { STRAPI_URL } from "../../services/strapiService";

const CMS_URL = STRAPI_URL;

// ─── Auth ──────────────────────────────────────────────────────────────────────

function useAuth() {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem("dt_editor_token"));
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) { setChecking(false); return; }
    fetch(`${CMS_URL}/api/users/me`, { headers: { Authorization: `JWT ${token}` } })
      .then(async (r) => { if (!r.ok || !(await r.json()).user) { setToken(null); sessionStorage.removeItem("dt_editor_token"); } })
      .catch(() => { setToken(null); sessionStorage.removeItem("dt_editor_token"); })
      .finally(() => setChecking(false));
  }, []); // eslint-disable-line

  const login = async (email: string, password: string) => {
    setError("");
    const res = await fetch(`${CMS_URL}/api/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) { setError("Invalid email or password."); return; }
    const data = await res.json();
    const t = data.token;
    if (!t) { setError("No CMS session received."); return; }
    sessionStorage.setItem("dt_editor_token", t);
    setToken(t);
    return true;
  };

  const logout = () => { sessionStorage.removeItem("dt_editor_token"); setToken(null); };

  return { token, checking, error, login, logout };
}

// ─── Login Form ───────────────────────────────────────────────────────────────

function LoginForm({ onLogin, error }: { onLogin: (email: string, pw: string) => void; error: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [focusEmail, setFocusEmail] = useState(false);
  const [focusPw, setFocusPw] = useState(false);

  const inputStyle = (focused: boolean): React.CSSProperties => ({
    width: "100%", padding: "11px 14px", borderRadius: 8,
    border: `1.5px solid ${focused ? "#ee3342" : "#e5e7eb"}`,
    fontSize: 15, marginBottom: 20, boxSizing: "border-box",
    outline: "none", transition: "border-color 0.15s", background: "#fafafa",
  });

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #003c75 0%, #001e3c 100%)", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <div style={{ background: "white", borderRadius: 16, padding: "52px 44px", width: 400, boxShadow: "0 24px 64px rgba(0,0,0,0.3)" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ width: 48, height: 48, background: "linear-gradient(135deg, #ee3342, #c8232f)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 800, color: "white", margin: "0 auto 16px" }}>D</div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#003c75", margin: "0 0 6px" }}>Dallas Trading</h1>
          <p style={{ color: "#9ca3af", margin: 0, fontSize: 13 }}>Page Editor — Sign in to continue</p>
        </div>
        {error && (
          <div style={{ background: "#fef2f2", color: "#b91c1c", padding: "10px 14px", borderRadius: 8, marginBottom: 20, fontSize: 13, border: "1px solid #fecaca" }}>{error}</div>
        )}
        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#6b7280", marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onLogin(email, password)}
          onFocus={() => setFocusEmail(true)}
          onBlur={() => setFocusEmail(false)}
          style={inputStyle(focusEmail)}
          placeholder="admin@dallastrading.net"
          autoFocus
        />
        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#6b7280", marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onLogin(email, password)}
          onFocus={() => setFocusPw(true)}
          onBlur={() => setFocusPw(false)}
          style={inputStyle(focusPw)}
          placeholder="••••••••"
        />
        <button
          onClick={() => onLogin(email, password)}
          style={{ width: "100%", padding: "13px", background: "linear-gradient(135deg, #ee3342, #c8232f)", color: "white", border: "none", borderRadius: 8, fontSize: 15, fontWeight: 700, cursor: "pointer", letterSpacing: "0.02em", transition: "opacity 0.15s" }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
        >
          Sign In →
        </button>
        <p style={{ textAlign: "center", marginTop: 20, fontSize: 12, color: "#9ca3af" }}>
          Use your Payload CMS admin credentials
        </p>
      </div>
    </div>
  );
}

// ─── Page Selector ────────────────────────────────────────────────────────────

const RED = "#ee3342";
const BLUE = "#003c75";

// These routes still render built-in content if their CMS document is removed.
const builtInPages = new Set([
  "home", "about", "management", "certificates", "our-products",
  "our-projects", "news", "contact-us", "career-opportunities",
]);

function PageSelector({ token, onSelect, logout }: { token: string; onSelect: (slug: string, id: number) => void; logout: () => void }) {
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSlug, setNewSlug] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  const [deleting, setDeleting] = useState<number | null>(null);
  const [notice, setNotice] = useState("");

  async function deletePage({ id, title, slug }: { id: number; title: string; slug: string }) {
    if (deleting !== null || builtInPages.has(slug)) return;
    if (!window.confirm(
      `Permanently delete “${title}” (/${slug}) and its layout?\n\nThis cannot be undone. Any menu links to this page will remain until you remove them in Site Settings.`
    )) return;

    setDeleting(id);
    setNotice("");
    try {
      const response = await fetch(`${CMS_URL}/api/pages/${id}`, {
        method: "DELETE",
        headers: { Authorization: `JWT ${token}` },
      });
      if (!response.ok) {
        setNotice(response.status === 401 || response.status === 403
          ? "Delete denied. Sign in again or check your CMS permissions."
          : `Could not delete /${slug} (${response.status}). Refresh the page list and try again.`);
        return;
      }
      setPages(current => current.filter(page => page.id !== id));
      setNotice(`Deleted /${slug}. Remove any remaining links in Site Settings → Navigation Menu Links.`);
    } catch {
      setNotice("Could not confirm deletion. Refresh the page list to check before trying again.");
    } finally {
      setDeleting(null);
    }
  }

  const loadPages = useCallback(() => {
    fetch(`${CMS_URL}/api/pages?limit=100&sort=title&depth=0`, { headers: { Authorization: `JWT ${token}` } })
      .then((r) => r.json())
      .then((d) => setPages(d.docs ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { loadPages(); }, [loadPages]);

  const createPage = async () => {
    if (!newSlug || !newTitle) return;
    setCreating(true);
    const res = await fetch(`${CMS_URL}/api/pages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `JWT ${token}` },
      body: JSON.stringify({ title: newTitle, slug: newSlug, sections: [] }),
    });
    if (res.ok) {
      const data = await res.json();
      onSelect(data.doc.slug, data.doc.id);
    }
    setCreating(false);
  };

  const pageIcons: Record<string, string> = {
    home: "🏠", about: "ℹ️", management: "👥", "contact-us": "✉️",
    news: "📰", "our-products": "📦",
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "#f0f2f5", overflowY: "auto", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      {/* Top bar */}
      <div style={{ background: BLUE, padding: "0 32px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 28, height: 28, background: RED, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: "white" }}>D</div>
          <span style={{ color: "white", fontWeight: 700, fontSize: 16, letterSpacing: "-0.3px" }}>Dallas Trading</span>
          <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginLeft: 4 }}>/ Page Editor</span>
        </div>
        <button onClick={logout} style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.8)", padding: "6px 16px", borderRadius: 6, cursor: "pointer", fontSize: 13 }}>Sign out</button>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px" }}>
        <div style={{ marginBottom: 36 }}>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: "#1a1a2e", margin: "0 0 6px" }}>Pages</h1>
          <p style={{ color: "#6b7280", margin: 0, fontSize: 14 }}>Select a page to open in the visual editor, or create a new one.</p>
        </div>

        {notice && <p role="status" style={{ background: "white", padding: 16, color: BLUE, borderRadius: 8 }}>{notice}</p>}
        {/* Page cards grid */}
        {loading ? (
          <div style={{ textAlign: "center", padding: 60, color: "#9ca3af" }}>Loading pages…</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16, marginBottom: 32 }}>
            {pages.map((p) => (
              <div
                key={p.id}
                onClick={() => { if (deleting !== p.id) onSelect(p.slug, p.id); }}
                onMouseEnter={() => setHover(p.id)}
                onMouseLeave={() => setHover(null)}
                style={{
                  background: "white",
                  borderRadius: 12,
                  overflow: "hidden",
                  cursor: "pointer",
                  boxShadow: hover === p.id ? "0 8px 24px rgba(0,0,0,0.12)" : "0 2px 8px rgba(0,0,0,0.06)",
                  transform: hover === p.id ? "translateY(-2px)" : "none",
                  transition: "all 0.2s ease",
                  border: hover === p.id ? `1.5px solid ${RED}` : "1.5px solid transparent",
                }}
              >
                {/* Preview thumbnail */}
                <div style={{ height: 120, background: `linear-gradient(135deg, ${BLUE}15, ${RED}15)`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                  <span style={{ fontSize: 36 }}>{pageIcons[p.slug] ?? "📄"}</span>
                  {p.puckLayout && (
                    <div style={{ position: "absolute", top: 10, right: 10, background: "#22c55e", color: "white", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20, letterSpacing: "0.05em" }}>LIVE</div>
                  )}
                </div>
                {/* Info */}
                <div style={{ padding: "14px 16px 16px" }}>
                  <div style={{ fontWeight: 700, color: "#1a1a2e", fontSize: 15, marginBottom: 4 }}>{p.title}</div>
                  <div style={{ fontSize: 12, color: "#9ca3af", fontFamily: "monospace" }}>/{p.slug}</div>
                  <div style={{ marginTop: 12, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 12, color: p.puckLayout ? "#16a34a" : "#9ca3af" }}>
                      {pageLayout(p)?.content?.length ? pageLayout(p).content.length + " editable sections" : "Blank layout"}
                    </span>
                    <div style={{ display: "flex", gap: 10 }}>
                      {!builtInPages.has(p.slug) && (
                        <button type="button" aria-label={`Delete ${p.title}`} disabled={deleting !== null}
                          onClick={event => { event.stopPropagation(); void deletePage(p); }}
                          style={{ background: "#fff1f2", color: "#ac1528", padding: "6px 9px", borderRadius: 6, border: 0, cursor: "pointer" }}>
                          {deleting === p.id ? "Deleting…" : "Delete"}
                        </button>
                      )}
                      <button type="button" disabled={deleting === p.id} aria-label={`Edit ${p.title}`}
                        style={{ fontSize: 13, color: BLUE, fontWeight: 600, background: "transparent", border: 0, cursor: "pointer" }}>Edit →</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Create new page card */}
            <div
              onClick={() => document.getElementById("new-page-form")?.scrollIntoView({ behavior: "smooth" })}
              onMouseEnter={() => setHover(-1)}
              onMouseLeave={() => setHover(null)}
              style={{
                background: hover === -1 ? `${RED}08` : "white",
                borderRadius: 12,
                overflow: "hidden",
                cursor: "pointer",
                border: `2px dashed ${hover === -1 ? RED : "#d1d5db"}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 190,
                transition: "all 0.2s ease",
                gap: 10,
              }}
            >
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: hover === -1 ? RED : "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, transition: "all 0.2s", color: hover === -1 ? "white" : "#9ca3af" }}>+</div>
              <span style={{ fontSize: 14, fontWeight: 600, color: hover === -1 ? RED : "#6b7280" }}>New Page</span>
            </div>
          </div>
        )}

        {/* Create form */}
        <div id="new-page-form" style={{ background: "white", borderRadius: 12, padding: 28, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
          <h3 style={{ color: BLUE, fontWeight: 700, fontSize: 15, margin: "0 0 20px", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ background: `${BLUE}15`, padding: "4px 10px", borderRadius: 6 }}>+ Create New Page</span>
          </h3>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Page Title (e.g. About Us)"
              style={{ flex: "1 1 200px", padding: "10px 14px", border: "1.5px solid #e5e7eb", borderRadius: 8, fontSize: 14, outline: "none" }}
              onFocus={(e) => { e.currentTarget.style.borderColor = RED; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "#e5e7eb"; }}
            />
            <input
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""))}
              placeholder="URL slug (e.g. about-us)"
              style={{ flex: "1 1 200px", padding: "10px 14px", border: "1.5px solid #e5e7eb", borderRadius: 8, fontSize: 14, fontFamily: "monospace", outline: "none" }}
              onFocus={(e) => { e.currentTarget.style.borderColor = RED; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "#e5e7eb"; }}
            />
            <button
              onClick={createPage}
              disabled={creating || !newSlug || !newTitle}
              style={{ padding: "10px 24px", background: creating || !newSlug || !newTitle ? "#e5e7eb" : RED, color: creating || !newSlug || !newTitle ? "#9ca3af" : "white", border: "none", borderRadius: 8, fontWeight: 700, cursor: creating || !newSlug || !newTitle ? "not-allowed" : "pointer", fontSize: 14, whiteSpace: "nowrap", transition: "background 0.2s" }}
            >
              {creating ? "Creating…" : "Create Page →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Editor ──────────────────────────────────────────────────────────────

// ─── Clean Puck theme — matches demo.puckeditor.com dark style ──────────────

const PUCK_THEME_CSS = `
/* ── Unified light theme with red accent ─────────────────────────────── */
:root {
  --puck-color-azure-04: #ee3342;
  --puck-color-azure-05: #ee3342;
  --puck-color-azure-06: #ee3342;
  --puck-color-azure-07: rgba(238,51,66,0.55);
  --puck-color-azure-08: rgba(238,51,66,0.25);
  --puck-color-azure-09: rgba(238,51,66,0.16);
  --puck-color-azure-10: rgba(238,51,66,0.10);
  --puck-color-azure-11: rgba(238,51,66,0.06);
  --puck-color-azure-12: rgba(238,51,66,0.03);
}

/* ── Left sidebar — light, consistent with rest ─────────────────────── */
[class*="_Sidebar--left"] {
  background: #fafbfc !important;
  border-inline-end: 1px solid #e5e7eb !important;
}

/* ── Right sidebar ───────────────────────────────────────────────────── */
[class*="_Sidebar--right"] {
  background: #fafbfc !important;
  border-inline-start: 1px solid #e5e7eb !important;
}

/* ── Canvas ──────────────────────────────────────────────────────────── */
[class*="_PuckCanvas"] {
  background: #f0f2f5 !important;
}
[class*="_PuckCanvas-root"] {
  box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 8px 24px rgba(0,0,0,0.06) !important;
  border-radius: 8px !important;
  /* With iframe mode disabled the canvas itself scrolls the page. */
  overflow: auto !important;
  overscroll-behavior: contain;
  touch-action: pan-x pan-y pinch-zoom;
}
[class*="_PuckCanvas-root"] [data-aos] {
  opacity: 1 !important;
  transform: none !important;
  transition: none !important;
}
[class*="_PuckPreview-frame"] {
  border-radius: 8px !important;
}

/* ── Buttons — Publish is red ────────────────────────────────────────── */
[class*="_Button--primary"] {
  background: #ee3342 !important;
  border-radius: 8px !important;
  font-weight: 600 !important;
}
[class*="_Button--primary"]:hover {
  background: #d12836 !important;
}

/* ── Action bar ──────────────────────────────────────────────────────── */
[class*="_ActionBar_"] {
  border-radius: 8px !important;
  box-shadow: 0 4px 16px rgba(0,0,0,0.15) !important;
}

/* ── Clean borders ───────────────────────────────────────────────────── */
[class*="_PuckLayout-inner"] { border: none !important; }
`;

export default function PageEditor() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const { token, checking, error, login, logout } = useAuth();

  // Inject dark-sidebar theme when editor is active
  useEffect(() => {
    const el = document.getElementById("dt-puck-theme");
    if (el) return;
    const style = document.createElement("style");
    style.id = "dt-puck-theme";
    style.textContent = PUCK_THEME_CSS;
    document.head.appendChild(style);
    return () => { document.getElementById("dt-puck-theme")?.remove(); };
  }, []);
  const [pageId, setPageId] = useState<number | null>(null);
  const [pageTitle, setPageTitle] = useState("");
  const [preview, setPreview] = useState<any>(null);
  const [puckData, setPuckData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // Load page data when slug is known and user is logged in
  const [reauth, setReauth] = useState(false);
  const [failure, setFailure] = useState("Publish failed");
  // A renewed session must not reload the page over unsaved edits.
  const signedIn = Boolean(token);
  useEffect(() => {
    if (!slug || !signedIn) return;
    const controller = new AbortController();
    setPuckData(null);
    setPageId(null);
    setLoading(true);
    fetch(`${CMS_URL}/api/pages?where[slug][equals]=${encodeURIComponent(slug)}&limit=1`, {
      signal: controller.signal,
      headers: { Authorization: `JWT ${sessionStorage.getItem("dt_editor_token")}` },
    })
      .then((r) => r.json())
      .then((d) => {
        if (controller.signal.aborted) return;
        const page = d.docs?.[0];
        if (!page) { setLoading(false); return; }
        setPageId(page.id);
        setPageTitle(page.title);
        setPuckData(pageLayout(page) ?? { content: [], root: { props: { title: page.title } } });
        setLoading(false);
      })
      .catch(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [slug, signedIn]);

  const handlePublish = useCallback(async (data: any) => {
    if (!pageId || !token) return;
    setSaveStatus("saving");
    try {
      const res = await fetch(`${CMS_URL}/api/pages/${pageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `JWT ${token}` },
        body: JSON.stringify({ puckLayout: data }),
      });
      if (res.status === 401 || res.status === 403) {
        setFailure("Publish denied. Check CMS permissions.");
        setSaveStatus("error");
        const me = await fetch(`${CMS_URL}/api/users/me`, {
          headers: { Authorization: `JWT ${token}` },
        });
        if (me.status === 401 || (me.ok && !(await me.json()).user)) setReauth(true);
        return;
      }
      setFailure(`Publish failed (${res.status})`);
      setSaveStatus(res.ok ? "saved" : "error");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch {
      setFailure("Unable to reach CMS");
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 3000);
    }
  }, [pageId, token]);

  if (checking) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#888" }}>Loading…</div>;
  if (!token) return <LoginForm onLogin={login} error={error} />;

  if (!slug) {
    return (
      <PageSelector
        token={token}
        logout={logout}
        onSelect={(s, id) => {
          setPageId(id);
          navigate(`/editor/${s}`);
        }}
      />
    );
  }

  if (loading) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#888" }}>Loading page…</div>;
  if (!puckData) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#c0392b" }}>Page "{slug}" not found in CMS.</div>;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "white", display: "flex", flexDirection: "column" }}>
      <Puck key={pageId}
        config={puckConfig}
        data={puckData}
        onPublish={handlePublish}
        iframe={{ enabled: false }}
        headerTitle={`${pageTitle} /`}
        headerPath={slug}
        overrides={{
          headerActions: ({ children }: any) => (
            <>
              <PreviewButton open={setPreview} />
              {saveStatus !== "idle" && (
                <span style={{ fontSize: 12, fontWeight: 500, color: saveStatus === "error" ? "#ef4444" : saveStatus === "saved" ? "#16a34a" : "#6b7280" }}>
                  {saveStatus === "saving" ? "Saving..." : saveStatus === "saved" ? "Saved" : failure}
                </span>
              )}
              <button
                onClick={() => navigate("/editor")}
                style={{ color: "#6b7280", fontSize: 13, fontWeight: 500, padding: "6px 12px", borderRadius: 6, border: "1px solid #e5e7eb", background: "#fff", cursor: "pointer" }}
              >
                All pages
              </button>
              <a
                href={`/${slug}`}
                target="_blank"
                rel="noreferrer"
                style={{ color: "#6b7280", fontSize: 13, fontWeight: 500, textDecoration: "none", padding: "6px 12px", borderRadius: 6, border: "1px solid #e5e7eb", background: "#fff", display: "inline-flex", alignItems: "center", gap: 4 }}
              >
                View page
              </a>
              <button
                onClick={logout}
                style={{ color: "#9ca3af", fontSize: 13, fontWeight: 500, padding: "6px 12px", borderRadius: 6, border: "none", background: "transparent", cursor: "pointer" }}
              >
                Sign out
              </button>
              {children}
            </>
          ),
        }}
      />
      {preview && <LayoutPreview data={preview} close={() => setPreview(null)} />}
      {reauth && <LoginForm error={error || "Session expired. Sign in, then click Publish again. Your edits are still here."}
        onLogin={async (email, password) => {
          if (await login(email, password)) {
            setReauth(false);
            setSaveStatus("idle");
          }
        }} />}
    </div>
  );
}
