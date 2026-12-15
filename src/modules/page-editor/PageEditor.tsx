import React, { useEffect, useState, useCallback } from "react";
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
      .then((r) => { if (!r.ok) { setToken(null); sessionStorage.removeItem("dt_editor_token"); } })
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
    sessionStorage.setItem("dt_editor_token", t);
    setToken(t);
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

function PageSelector({ token, onSelect, logout }: { token: string; onSelect: (slug: string, id: number) => void; logout: () => void }) {
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSlug, setNewSlug] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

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
    home: "🏠", "about-us": "ℹ️", management: "👥", "contact-us": "✉️",
    news: "📰", products: "📦",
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

        {/* Page cards grid */}
        {loading ? (
          <div style={{ textAlign: "center", padding: 60, color: "#9ca3af" }}>Loading pages…</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16, marginBottom: 32 }}>
            {pages.map((p) => (
              <div
                key={p.id}
                onClick={() => onSelect(p.slug, p.id)}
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
                      {p.puckLayout ? "Visual layout" : "No layout yet"}
                    </span>
                    <span style={{ fontSize: 13, color: RED, fontWeight: 600 }}>Edit →</span>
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

// ─── Puck theme override (dark sidebar + brand red accent) ───────────────────

const PUCK_THEME_CSS = `
/* ═══════════════════════════════════════════════════════════════════════════
   Dallas Trading – Puck Editor Skin
   Dark sidebar · Brand red accent · Polished panels
   ═══════════════════════════════════════════════════════════════════════════ */

/* ── 1. Brand accent: replace Puck azure blue → Dallas red ────────────── */
:root {
  --puck-color-azure-01: #4a0010;
  --puck-color-azure-02: #6a0820;
  --puck-color-azure-03: #a81030;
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

/* ── 2. Left sidebar — dark navy ──────────────────────────────────────── */
[class*="_Sidebar--left"] {
  background: #0c1627 !important;
  border-inline-end: 1px solid rgba(255,255,255,0.06) !important;
}

/* Section titles ("Components", "Outline") */
[class*="_Sidebar--left"] [class*="SidebarSection-title"] {
  background: rgba(255,255,255,0.03) !important;
  color: rgba(255,255,255,0.3) !important;
  border-bottom: 1px solid rgba(255,255,255,0.06) !important;
  border-top: 1px solid rgba(255,255,255,0.06) !important;
  text-transform: uppercase !important;
  font-size: 10px !important;
  letter-spacing: 0.1em !important;
  font-weight: 600 !important;
}
[class*="_Sidebar--left"] [class*="SidebarSection-content"] {
  background: transparent !important;
}
[class*="_Sidebar--left"] [class*="SidebarSection"] {
  color: rgba(255,255,255,0.7) !important;
}
[class*="_Sidebar--left"] [class*="SidebarSection-heading"] {
  color: rgba(255,255,255,0.3) !important;
}

/* ComponentList section header */
[class*="_Sidebar--left"] [class*="ComponentList-title"] {
  color: rgba(255,255,255,0.35) !important;
  font-weight: 600 !important;
}
[class*="_Sidebar--left"] [class*="ComponentList-title"]:hover {
  background: rgba(255,255,255,0.06) !important;
  color: rgba(255,255,255,0.65) !important;
}
[class*="_Sidebar--left"] [class*="ComponentList-titleIcon"] {
  color: rgba(255,255,255,0.2) !important;
}

/* Draggable component cards */
[class*="_Sidebar--left"] [class*="DrawerItem-draggable"] {
  background: rgba(255,255,255,0.03) !important;
  border: 1px solid rgba(255,255,255,0.06) !important;
  color: rgba(255,255,255,0.72) !important;
  border-radius: 8px !important;
  transition: all 0.15s ease !important;
}
[class*="_Sidebar--left"] [class*="DrawerItem-draggable"]:hover {
  background: rgba(238,51,66,0.12) !important;
  border-color: rgba(238,51,66,0.25) !important;
  color: #fff !important;
  transform: translateX(2px);
}
[class*="_Sidebar--left"] [class*="DrawerItem-name"] {
  font-weight: 500 !important;
}

/* Sidebar scroll & drag handle */
[class*="_Sidebar--left"] [class*="Drawer-draggable"] {
  color: rgba(255,255,255,0.2) !important;
}

/* Breadcrumbs in left sidebar */
[class*="_Sidebar--left"] [class*="SidebarSection-breadcrumb"] {
  color: rgba(255,255,255,0.5) !important;
}
[class*="_Sidebar--left"] [class*="SidebarSection-breadcrumbLabel"] {
  color: rgba(238,51,66,0.8) !important;
}

/* ── 3. Right sidebar — clean white with subtle improvements ──────────── */
[class*="_Sidebar--right"] {
  background: #fafbfc !important;
  border-inline-start: 1px solid #e8eaed !important;
}
[class*="_Sidebar--right"] [class*="SidebarSection-title"] {
  background: #fff !important;
  border-bottom: 1px solid #eee !important;
  font-weight: 700 !important;
  color: #1a1a2e !important;
  font-size: 13px !important;
}
[class*="_Sidebar--right"] [class*="SidebarSection-breadcrumbLabel"] {
  color: #ee3342 !important;
}

/* ── 4. Canvas area ───────────────────────────────────────────────────── */
[class*="_PuckCanvas"] {
  background: #eef0f4 !important;
}

/* Canvas controls bar (zoom, responsive) */
[class*="_PuckCanvas-controls"] {
  background: rgba(255,255,255,0.95) !important;
  backdrop-filter: blur(12px) !important;
  border-bottom: 1px solid #e8eaed !important;
}

/* ── 5. Action bar on selected components ─────────────────────────────── */
[class*="_ActionBar_"] {
  background: #0c1627 !important;
  border-radius: 8px !important;
  box-shadow: 0 8px 24px rgba(0,0,0,0.25) !important;
}

/* ── 6. Field inputs in right panel ───────────────────────────────────── */
[class*="_Sidebar--right"] input[type="text"],
[class*="_Sidebar--right"] input[type="number"],
[class*="_Sidebar--right"] textarea,
[class*="_Sidebar--right"] select {
  border-radius: 6px !important;
  border: 1.5px solid #e0e2e6 !important;
  transition: border-color 0.15s ease !important;
}
[class*="_Sidebar--right"] input:focus,
[class*="_Sidebar--right"] textarea:focus,
[class*="_Sidebar--right"] select:focus {
  border-color: #ee3342 !important;
  box-shadow: 0 0 0 3px rgba(238,51,66,0.08) !important;
  outline: none !important;
}

/* ── 7. Scrollbar styling ─────────────────────────────────────────────── */
[class*="_Sidebar--left"]::-webkit-scrollbar,
[class*="_Sidebar--left"] *::-webkit-scrollbar {
  width: 4px;
}
[class*="_Sidebar--left"]::-webkit-scrollbar-track,
[class*="_Sidebar--left"] *::-webkit-scrollbar-track {
  background: transparent;
}
[class*="_Sidebar--left"]::-webkit-scrollbar-thumb,
[class*="_Sidebar--left"] *::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,0.1);
  border-radius: 2px;
}

/* ── 8. Loading overlay ───────────────────────────────────────────────── */
[class*="SidebarSection-loadingOverlay"] {
  background: rgba(12,22,39,0.6) !important;
}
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
  const [puckData, setPuckData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // Load page data when slug is known and user is logged in
  useEffect(() => {
    if (!slug || !token) return;
    setLoading(true);
    fetch(`${CMS_URL}/api/pages?where[slug][equals]=${slug}&limit=1`, {
      headers: { Authorization: `JWT ${token}` },
    })
      .then((r) => r.json())
      .then((d) => {
        const page = d.docs?.[0];
        if (!page) { setLoading(false); return; }
        setPageId(page.id);
        setPageTitle(page.title);
        setPuckData(page.puckLayout ?? { content: [], root: { props: { title: page.title } } });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug, token]);

  const handlePublish = useCallback(async (data: any) => {
    if (!pageId || !token) return;
    setSaveStatus("saving");
    try {
      const res = await fetch(`${CMS_URL}/api/pages/${pageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `JWT ${token}` },
        body: JSON.stringify({ puckLayout: data }),
      });
      setSaveStatus(res.ok ? "saved" : "error");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch {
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
      <Puck
        config={puckConfig}
        data={puckData}
        onPublish={handlePublish}
        overrides={{
          header: ({ actions }: any) => (
            <div style={{ background: BLUE, height: 52, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", boxShadow: "0 2px 8px rgba(0,0,0,0.2)", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
              {/* Left */}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <button
                  onClick={() => navigate("/editor")}
                  style={{ background: "rgba(255,255,255,0.1)", border: "none", color: "rgba(255,255,255,0.8)", padding: "5px 12px", borderRadius: 6, cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}
                >
                  ← Pages
                </button>
                <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.2)" }} />
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 22, height: 22, background: RED, borderRadius: 5, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "white" }}>D</div>
                  <span style={{ color: "white", fontWeight: 700, fontSize: 14 }}>{pageTitle}</span>
                  <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, fontFamily: "monospace" }}>/{slug}</span>
                </div>
              </div>

              {/* Right */}
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {saveStatus !== "idle" && (
                  <span style={{ fontSize: 12, color: saveStatus === "error" ? "#fca5a5" : saveStatus === "saving" ? "rgba(255,255,255,0.6)" : "#86efac", fontWeight: 600 }}>
                    {saveStatus === "saving" ? "Saving…" : saveStatus === "saved" ? "✓ Saved" : "⚠ Error"}
                  </span>
                )}
                <a
                  href={`/${slug}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: "rgba(255,255,255,0.7)", fontSize: 13, textDecoration: "none", padding: "5px 10px", borderRadius: 6, background: "rgba(255,255,255,0.08)" }}
                >
                  Preview ↗
                </a>
                <button
                  onClick={logout}
                  style={{ background: "rgba(255,255,255,0.08)", border: "none", color: "rgba(255,255,255,0.7)", padding: "5px 12px", borderRadius: 6, cursor: "pointer", fontSize: 13 }}
                >
                  Sign out
                </button>
                {/* Puck's default publish action */}
                <div style={{ marginLeft: 4 }}>{actions}</div>
              </div>
            </div>
          ),
        }}
      />
    </div>
  );
}
