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
   Dallas Trading – Puck Editor Skin v2
   Professional dark theme · Brand red accent · Webflow-grade polish
   ═══════════════════════════════════════════════════════════════════════════ */

/* ── 1. Brand accent ─────────────────────────────────────────────────── */
:root {
  /* Keep azure-01..03 as dark neutrals (used for button active/hover bg) */
  --puck-color-azure-01: #111827;
  --puck-color-azure-02: #1f2937;
  --puck-color-azure-03: #374151;
  /* 04-06 = accent (red for outlines, active text, focus rings) */
  --puck-color-azure-04: #ee3342;
  --puck-color-azure-05: #ee3342;
  --puck-color-azure-06: #ee3342;
  --puck-color-azure-07: rgba(238,51,66,0.55);
  --puck-color-azure-08: rgba(238,51,66,0.25);
  --puck-color-azure-09: rgba(238,51,66,0.16);
  --puck-color-azure-10: rgba(238,51,66,0.10);
  --puck-color-azure-11: rgba(238,51,66,0.06);
  --puck-color-azure-12: rgba(238,51,66,0.03);
  --puck-color-grey-01: #111827;
  --puck-color-grey-02: #1f2937;
  --puck-color-grey-03: #374151;
  --puck-color-grey-04: #4b5563;
  --puck-color-grey-05: #6b7280;
}

/* ── Global font ─────────────────────────────────────────────────────── */
[class*="_Puck"],
[class*="_PuckLayout"],
[class*="_Sidebar"],
[class*="_PuckHeader"],
[class*="_PuckCanvas"],
[class*="_PuckFields"] {
  font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif !important;
  -webkit-font-smoothing: antialiased !important;
  -moz-osx-font-smoothing: grayscale !important;
}

/* ── 2. Left sidebar — dark charcoal ─────────────────────────────────── */
[class*="_Sidebar--left"] {
  background: #1a1a1e !important;
  border-inline-end: 1px solid rgba(255,255,255,0.06) !important;
  box-shadow: none !important;
}

/* Section titles ("Components", "Outline") */
[class*="_Sidebar--left"] [class*="SidebarSection-title"] {
  background: transparent !important;
  color: rgba(255,255,255,0.4) !important;
  border-bottom: 1px solid rgba(255,255,255,0.06) !important;
  border-top: none !important;
  text-transform: uppercase !important;
  font-size: 10px !important;
  letter-spacing: 0.1em !important;
  font-weight: 600 !important;
  padding: 12px 14px !important;
}
[class*="_Sidebar--left"] [class*="SidebarSection-content"] {
  background: transparent !important;
  padding: 4px 6px !important;
}
[class*="_Sidebar--left"] [class*="SidebarSection"] {
  color: rgba(255,255,255,0.7) !important;
  border-bottom: none !important;
}
[class*="_Sidebar--left"] [class*="SidebarSection-heading"] {
  color: rgba(255,255,255,0.3) !important;
}

/* ComponentList category headers */
[class*="_Sidebar--left"] [class*="ComponentList-title"] {
  color: rgba(255,255,255,0.3) !important;
  font-weight: 600 !important;
  font-size: 10px !important;
  letter-spacing: 0.1em !important;
  text-transform: uppercase !important;
  padding: 12px 12px 6px !important;
  margin-bottom: 0 !important;
}
[class*="_Sidebar--left"] [class*="ComponentList-title"]:hover {
  color: rgba(255,255,255,0.5) !important;
}
[class*="_Sidebar--left"] [class*="ComponentList-titleIcon"] {
  color: rgba(255,255,255,0.2) !important;
}

/* Draggable component cards — glass morphism style */
[class*="_Sidebar--left"] [class*="DrawerItem-draggable"] {
  background: rgba(255,255,255,0.04) !important;
  border: 1px solid rgba(255,255,255,0.06) !important;
  color: rgba(255,255,255,0.75) !important;
  border-radius: 8px !important;
  transition: all 0.2s cubic-bezier(0.4,0,0.2,1) !important;
  margin-bottom: 2px !important;
  padding: 8px 12px !important;
}
[class*="_Sidebar--left"] [class*="DrawerItem-draggable"]:hover {
  background: rgba(238,51,66,0.1) !important;
  border-color: rgba(238,51,66,0.3) !important;
  color: #fff !important;
  transform: translateX(3px);
  box-shadow: 0 2px 12px rgba(238,51,66,0.15) !important;
}
[class*="_Sidebar--left"] [class*="DrawerItem-name"] {
  font-weight: 500 !important;
  font-size: 13px !important;
}

/* Sidebar drag handle dots */
[class*="_Sidebar--left"] [class*="DragIcon"] {
  color: rgba(255,255,255,0.15) !important;
}
[class*="_Sidebar--left"] [class*="DrawerItem-draggable"]:hover [class*="DragIcon"] {
  color: rgba(238,51,66,0.5) !important;
}

/* Breadcrumbs in left sidebar */
[class*="_Sidebar--left"] [class*="SidebarSection-breadcrumb"] {
  color: rgba(255,255,255,0.5) !important;
}
[class*="_Sidebar--left"] [class*="SidebarSection-breadcrumbLabel"] {
  color: rgba(238,51,66,0.9) !important;
  font-weight: 600 !important;
}

/* Layer tree (outline view) */
[class*="_Sidebar--left"] [class*="LayerTree"] {
  color: rgba(255,255,255,0.7) !important;
}
[class*="_Sidebar--left"] [class*="Layer-clickable"] {
  border-radius: 6px !important;
  transition: all 0.15s ease !important;
}
[class*="_Sidebar--left"] [class*="Layer-clickable"]:hover {
  background: rgba(255,255,255,0.05) !important;
}
[class*="_Sidebar--left"] [class*="Layer--isSelected"] [class*="Layer-clickable"] {
  background: rgba(238,51,66,0.12) !important;
  border-left: 2px solid #ee3342 !important;
}
[class*="_Sidebar--left"] [class*="Layer-name"] {
  color: rgba(255,255,255,0.7) !important;
  font-size: 13px !important;
}
[class*="_Sidebar--left"] [class*="Layer--isSelected"] [class*="Layer-name"] {
  color: #fff !important;
  font-weight: 600 !important;
}
[class*="_Sidebar--left"] [class*="Layer-icon"],
[class*="_Sidebar--left"] [class*="Layer-zoneIcon"] {
  color: rgba(255,255,255,0.25) !important;
}
[class*="_Sidebar--left"] [class*="Layer-chevron"] {
  color: rgba(255,255,255,0.2) !important;
}
[class*="_Sidebar--left"] [class*="LayerTree-zoneTitle"] {
  color: rgba(255,255,255,0.3) !important;
  font-size: 10px !important;
  text-transform: uppercase !important;
  letter-spacing: 0.08em !important;
}

/* ── 3. Right sidebar — clean property panel ──────────────────────────── */
[class*="_Sidebar--right"] {
  background: #fff !important;
  border-inline-start: 1px solid #e5e7eb !important;
  box-shadow: none !important;
}
[class*="_Sidebar--right"] [class*="SidebarSection-title"] {
  background: #f9fafb !important;
  border-bottom: 1px solid #e5e7eb !important;
  font-weight: 600 !important;
  color: #111827 !important;
  font-size: 11px !important;
  text-transform: uppercase !important;
  letter-spacing: 0.08em !important;
  padding: 10px 16px !important;
}
[class*="_Sidebar--right"] [class*="SidebarSection-breadcrumbLabel"] {
  color: #ee3342 !important;
  font-weight: 600 !important;
}
[class*="_Sidebar--right"] [class*="SidebarSection-content"] {
  padding: 16px !important;
  background: #fff !important;
}

/* Sidebar resize handle */
[class*="Sidebar-resizeHandle"] {
  background: transparent !important;
  width: 3px !important;
  transition: background 0.2s ease !important;
}
[class*="Sidebar-resizeHandle"]:hover {
  background: rgba(238,51,66,0.4) !important;
}

/* ── 4. Canvas area — clean workspace ─────────────────────────────────── */
[class*="_PuckCanvas"] {
  background: #f0f2f5 !important;
}

/* Canvas controls bar (zoom, responsive, breakpoints) */
[class*="_PuckCanvas-controls"] {
  background: #fff !important;
  border-bottom: 1px solid #e5e7eb !important;
  box-shadow: none !important;
  padding: 6px 12px !important;
}
[class*="_PuckCanvas-controls"] select,
[class*="_PuckCanvas-controls"] button {
  color: #6b7280 !important;
  font-size: 12px !important;
}

/* Canvas frame — the actual page preview container */
[class*="_PuckCanvas-root"] {
  box-shadow:
    0 1px 3px rgba(0,0,0,0.06),
    0 8px 24px rgba(0,0,0,0.06),
    0 0 0 1px rgba(0,0,0,0.04) !important;
  border-radius: 8px !important;
  overflow: hidden !important;
  margin: 20px auto !important;
}

/* Preview iframe */
[class*="_PuckPreview-frame"] {
  border-radius: 8px !important;
}

/* Canvas inner spacing */
[class*="_PuckCanvas-inner"] {
  padding: 20px !important;
}

/* ── 5. Action bar on selected components ─────────────────────────────── */
[class*="_ActionBar_"] {
  background: #1a1a1e !important;
  border-radius: 10px !important;
  box-shadow: 0 12px 40px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.05) !important;
  padding: 4px !important;
}
[class*="_ActionBar-action"] {
  border-radius: 6px !important;
  transition: all 0.15s ease !important;
  color: rgba(255,255,255,0.7) !important;
}
[class*="_ActionBar-action"]:hover {
  background: rgba(238,51,66,0.15) !important;
  color: #ee3342 !important;
}
[class*="_ActionBar-label"] {
  color: rgba(255,255,255,0.5) !important;
  font-size: 11px !important;
  font-weight: 600 !important;
}

/* ── 6. Field inputs in right panel ───────────────────────────────────── */
[class*="_Sidebar--right"] input[type="text"],
[class*="_Sidebar--right"] input[type="number"],
[class*="_Sidebar--right"] input[type="url"],
[class*="_Sidebar--right"] textarea,
[class*="_Sidebar--right"] select {
  border-radius: 8px !important;
  border: 1.5px solid #e0e2e6 !important;
  transition: all 0.2s ease !important;
  font-size: 13px !important;
  padding: 8px 12px !important;
  background: #fff !important;
}
[class*="_Sidebar--right"] input:focus,
[class*="_Sidebar--right"] textarea:focus,
[class*="_Sidebar--right"] select:focus {
  border-color: #ee3342 !important;
  box-shadow: 0 0 0 3px rgba(238,51,66,0.08) !important;
  outline: none !important;
}

/* Field labels */
[class*="_PuckFields-field"] label {
  font-size: 12px !important;
  font-weight: 600 !important;
  color: #374151 !important;
  letter-spacing: 0.02em !important;
}

/* Array field items (slide editors etc.) */
[class*="_ArrayFieldItem_"] {
  border-radius: 8px !important;
  border: 1px solid #e5e7eb !important;
  overflow: hidden !important;
  transition: all 0.15s ease !important;
}
[class*="_ArrayFieldItem_"]:hover {
  border-color: #d1d5db !important;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04) !important;
}
[class*="_ArrayFieldItem-summary"] {
  background: #f9fafb !important;
  font-weight: 600 !important;
  font-size: 13px !important;
}
[class*="_ArrayFieldItem--isExpanded"] [class*="ArrayFieldItem-summary"] {
  background: #fff !important;
  border-bottom: 1px solid #eee !important;
}
[class*="_ArrayFieldItem-body"] {
  background: #fff !important;
}
[class*="_ArrayField-addButton"] {
  border-radius: 8px !important;
  border: 1.5px dashed #d1d5db !important;
  transition: all 0.2s ease !important;
  font-weight: 600 !important;
}
[class*="_ArrayField-addButton"]:hover {
  border-color: #ee3342 !important;
  color: #ee3342 !important;
  background: rgba(238,51,66,0.03) !important;
}

/* ── 7. Buttons ──────────────────────────────────────────────────────── */
[class*="_Button--primary"] {
  background: #ee3342 !important;
  border-radius: 8px !important;
  font-weight: 600 !important;
  box-shadow: 0 1px 3px rgba(0,0,0,0.12) !important;
  transition: all 0.2s ease !important;
  letter-spacing: 0.01em !important;
  font-size: 13px !important;
}
[class*="_Button--primary"]:hover {
  background: #d12836 !important;
  box-shadow: 0 4px 12px rgba(238,51,66,0.3) !important;
}
[class*="_Button--secondary"] {
  border-radius: 8px !important;
  font-weight: 600 !important;
  transition: all 0.15s ease !important;
  font-size: 13px !important;
  color: #374151 !important;
}
[class*="_Button--secondary"]:hover {
  background: #f3f4f6 !important;
}

/* ── 8. Component selection & hover in canvas ────────────────────────── */
[class*="_DraggableComponent--isSelected"] > [class*="DraggableComponent-overlay"] {
  outline: 2px solid #ee3342 !important;
  outline-offset: -2px !important;
  border-radius: 4px !important;
}
[class*="_DraggableComponent--hover"] > [class*="DraggableComponent-overlay"] {
  outline: 2px dashed rgba(238,51,66,0.4) !important;
  outline-offset: -2px !important;
  border-radius: 4px !important;
}

/* ── 9. DropZone highlights ──────────────────────────────────────────── */
[class*="_DropZone--isDestination"] {
  background: rgba(238,51,66,0.06) !important;
  outline: 2px dashed rgba(238,51,66,0.3) !important;
  border-radius: 8px !important;
}

/* ── 10. PuckHeader wrapper — dark to match our custom header ─────────── */
[class*="_PuckHeader_"] {
  background: #1a1a1e !important;
  border-bottom: 1px solid rgba(255,255,255,0.08) !important;
  color: #fff !important;
}
[class*="_PuckHeader-inner"] {
  padding: 0 !important;
  gap: 0 !important;
}
[class*="_PuckHeader-toggle"] {
  color: rgba(255,255,255,0.5) !important;
  transition: all 0.15s ease !important;
}
[class*="_PuckHeader-toggle"]:hover {
  color: #fff !important;
  background: rgba(255,255,255,0.08) !important;
  border-radius: 6px !important;
}
/* Hide default Puck title/path since we render our own */
[class*="_PuckHeader-title"] {
  display: none !important;
}

/* ── 11. Icon buttons (zoom controls etc.) ───────────────────────────── */
[class*="_IconButton_"] {
  border-radius: 6px !important;
  transition: all 0.15s ease !important;
}
[class*="_IconButton_"]:hover {
  background: rgba(238,51,66,0.08) !important;
  color: #ee3342 !important;
}

/* ── 12. Scrollbar styling — dark sidebar ────────────────────────────── */
[class*="_Sidebar--left"]::-webkit-scrollbar,
[class*="_Sidebar--left"] *::-webkit-scrollbar {
  width: 5px;
}
[class*="_Sidebar--left"]::-webkit-scrollbar-track,
[class*="_Sidebar--left"] *::-webkit-scrollbar-track {
  background: transparent;
}
[class*="_Sidebar--left"]::-webkit-scrollbar-thumb,
[class*="_Sidebar--left"] *::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,0.08);
  border-radius: 3px;
}
[class*="_Sidebar--left"]::-webkit-scrollbar-thumb:hover,
[class*="_Sidebar--left"] *::-webkit-scrollbar-thumb:hover {
  background: rgba(255,255,255,0.15);
}

/* Right sidebar scrollbar */
[class*="_Sidebar--right"]::-webkit-scrollbar,
[class*="_Sidebar--right"] *::-webkit-scrollbar {
  width: 5px;
}
[class*="_Sidebar--right"]::-webkit-scrollbar-track,
[class*="_Sidebar--right"] *::-webkit-scrollbar-track {
  background: transparent;
}
[class*="_Sidebar--right"]::-webkit-scrollbar-thumb,
[class*="_Sidebar--right"] *::-webkit-scrollbar-thumb {
  background: rgba(0,0,0,0.08);
  border-radius: 3px;
}

/* ── 13. Loading overlay ─────────────────────────────────────────────── */
[class*="SidebarSection-loadingOverlay"] {
  background: rgba(26,26,30,0.7) !important;
  backdrop-filter: blur(4px) !important;
}
[class*="_PuckCanvas-loader"] {
  color: #ee3342 !important;
}

/* ── 14. Inline text editing ─────────────────────────────────────────── */
[class*="_InlineTextField"] {
  caret-color: #ee3342 !important;
}

/* ── 15. PuckLayout outer wrapper — no border noise ──────────────────── */
[class*="_PuckLayout-inner"] {
  border: none !important;
}

/* ── 16. Pulse animation for saving indicator ────────────────────────── */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

/* ── 17. Header path breadcrumb ──────────────────────────────────────── */
[class*="_PuckHeader-path"] {
  display: none !important;
}

/* ── 18. Modal / drawer overlays ─────────────────────────────────────── */
[class*="_ExternalInputModal"] {
  border-radius: 12px !important;
  overflow: hidden !important;
}

/* ── 19. Drag preview ghost ──────────────────────────────────────────── */
[class*="_Drawer-draggableBg"] {
  background: rgba(238,51,66,0.08) !important;
  border: 1.5px dashed rgba(238,51,66,0.3) !important;
  border-radius: 8px !important;
}

/* ── 20. Hide default Puck drawer item styles (we render via componentItem override) */
[class*="_Sidebar--left"] [class*="DrawerItem-draggable"] {
  background: none !important;
  border: none !important;
  padding: 0 !important;
  margin: 0 !important;
}
[class*="_Sidebar--left"] [class*="DrawerItem-name"] {
  display: none !important;
}
[class*="_Sidebar--left"] [class*="DragIcon"] {
  display: none !important;
}

/* ── 21. Category group styling ──────────────────────────────────────── */
[class*="_Sidebar--left"] [class*="ComponentList"] {
  margin-bottom: 4px !important;
}
[class*="_Sidebar--left"] [class*="ComponentList-content"] {
  padding: 0 4px 4px !important;
  gap: 2px !important;
  display: flex !important;
  flex-direction: column !important;
}

/* ── 22. Right panel — section borders ────────────────────────────────── */
[class*="_Sidebar--right"] [class*="SidebarSection"] {
  border-bottom: 1px solid #f0f0f0 !important;
}
`;

// ─── SVG Icons for component sidebar items ─────────────────────────────────

const COMP_ICONS: Record<string, React.ReactNode> = {
  HeroCarousel: ( // slides/carousel
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 8h20"/><circle cx="8" cy="15" r="1"/><circle cx="12" cy="15" r="1"/><circle cx="16" cy="15" r="1"/></svg>
  ),
  StatsSection: ( // bar chart
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="12" width="4" height="8" rx="1"/><rect x="10" y="6" width="4" height="14" rx="1"/><rect x="17" y="2" width="4" height="18" rx="1"/></svg>
  ),
  TributeSection: ( // user/heart
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
  ),
  TextSection: ( // align left text
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="10" x2="17" y2="10"/><line x1="3" y1="14" x2="21" y2="14"/><line x1="3" y1="18" x2="14" y2="18"/></svg>
  ),
  ImageBanner: ( // image
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
  ),
  OfficesSection: ( // map pin
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
  ),
  PartnersSection: ( // handshake/link
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>
  ),
  RecentNewsSection: ( // newspaper
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h16a2 2 0 002-2V4a2 2 0 00-2-2H8a2 2 0 00-2 2v16a2 2 0 01-2 2zm0 0a2 2 0 01-2-2v-9h4"/><line x1="10" y1="6" x2="18" y2="6"/><line x1="10" y1="10" x2="18" y2="10"/><line x1="10" y1="14" x2="14" y2="14"/></svg>
  ),
  ProductsPreview: ( // grid/box
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
  ),
  CallToAction: ( // megaphone
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12l-10 5V7l10 5z"/><path d="M12 7v10"/><rect x="2" y="9" width="4" height="6" rx="1"/><path d="M6 12h6"/></svg>
  ),
  TeamSection: ( // users
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
  ),
  ContactForm: ( // mail
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22 7 12 13 2 7"/></svg>
  ),
  Spacer: ( // arrows vertical
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="3" x2="12" y2="21"/><polyline points="8 7 12 3 16 7"/><polyline points="8 17 12 21 16 17"/></svg>
  ),
  Heading: ( // type/T
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="8" y1="20" x2="16" y2="20"/></svg>
  ),
  Paragraph: ( // text paragraph
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="3" y1="14" x2="18" y2="14"/><line x1="3" y1="18" x2="15" y2="18"/></svg>
  ),
  Button: ( // rounded rect
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="8" width="18" height="8" rx="4"/><line x1="9" y1="12" x2="15" y2="12"/></svg>
  ),
  Divider: ( // minus line
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/></svg>
  ),
  Section: ( // layers
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
  ),
};

const COMP_LABELS: Record<string, string> = {
  HeroCarousel: "Hero Carousel",
  StatsSection: "Statistics",
  TributeSection: "Tribute",
  TextSection: "Text Block",
  ImageBanner: "Image Banner",
  OfficesSection: "Office Locations",
  PartnersSection: "Partners",
  RecentNewsSection: "Recent News",
  ProductsPreview: "Products Grid",
  CallToAction: "Call To Action",
  TeamSection: "Team",
  ContactForm: "Contact Form",
  Spacer: "Spacer",
  Heading: "Heading",
  Paragraph: "Paragraph",
  Button: "Button",
  Divider: "Divider",
  Section: "Section",
};

// ─── Custom component item renderer ─────────────────────────────────────────

function ComponentItem({ name, children }: { name: string; children: React.ReactNode }) {
  const [hovered, setHovered] = React.useState(false);
  const icon = COMP_ICONS[name];

  // readable label from PascalCase
  const label = COMP_LABELS[name] || name.replace(/([A-Z])/g, " $1").replace(/^ /, "").trim();

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 10px",
        borderRadius: 8,
        cursor: "grab",
        transition: "all 0.15s ease",
        background: hovered ? "rgba(255,255,255,0.08)" : "transparent",
      }}
    >
      {icon && (
        <div style={{
          width: 30, height: 30,
          borderRadius: 7,
          background: hovered ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.05)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: hovered ? "#ee3342" : "rgba(255,255,255,0.35)",
          transition: "all 0.15s ease",
          flexShrink: 0,
        }}>
          {icon}
        </div>
      )}
      <span style={{
        fontSize: 13,
        fontWeight: 500,
        color: hovered ? "#fff" : "rgba(255,255,255,0.65)",
        transition: "color 0.15s ease",
      }}>
        {label}
      </span>
    </div>
  );
}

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
          componentItem: ({ name }: any) => (
            <ComponentItem name={name}>{name}</ComponentItem>
          ),
          header: ({ actions }: any) => (
            <div style={{
              background: "#1a1a1e",
              height: 48,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 12px 0 6px",
              borderBottom: "1px solid rgba(255,255,255,0.06)",
              fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif",
              WebkitFontSmoothing: "antialiased",
            }}>
              {/* Left — navigation & identity */}
              <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
                <button
                  onClick={() => navigate("/editor")}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                  style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.5)", padding: "6px 10px", borderRadius: 6, cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 4, transition: "all 0.15s" }}
                  title="Back to all pages"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                  Pages
                </button>
                <div style={{ width: 1, height: 18, background: "rgba(255,255,255,0.1)", margin: "0 6px" }} />
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 8px", borderRadius: 6 }}>
                  <div style={{
                    width: 24, height: 24,
                    background: "linear-gradient(135deg, #ee3342 0%, #c8232f 100%)",
                    borderRadius: 6,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, fontWeight: 800, color: "white",
                    boxShadow: "0 2px 8px rgba(238,51,66,0.3)",
                  }}>D</div>
                  <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
                    <span style={{ color: "#fff", fontWeight: 700, fontSize: 13, letterSpacing: "-0.2px" }}>{pageTitle}</span>
                    <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 10, fontFamily: "'SF Mono', 'Fira Code', monospace", letterSpacing: "0.02em" }}>/{slug}</span>
                  </div>
                </div>
              </div>

              {/* Center — save status */}
              <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 6 }}>
                {saveStatus !== "idle" && (
                  <div style={{
                    display: "flex", alignItems: "center", gap: 6,
                    padding: "4px 12px", borderRadius: 20,
                    background: saveStatus === "error" ? "rgba(239,68,68,0.15)" : saveStatus === "saved" ? "rgba(34,197,94,0.12)" : "rgba(255,255,255,0.06)",
                    transition: "all 0.3s ease",
                  }}>
                    <div style={{
                      width: 6, height: 6, borderRadius: "50%",
                      background: saveStatus === "error" ? "#ef4444" : saveStatus === "saved" ? "#22c55e" : "rgba(255,255,255,0.4)",
                      animation: saveStatus === "saving" ? "pulse 1.5s ease infinite" : "none",
                    }} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: saveStatus === "error" ? "#fca5a5" : saveStatus === "saved" ? "#86efac" : "rgba(255,255,255,0.5)" }}>
                      {saveStatus === "saving" ? "Saving changes…" : saveStatus === "saved" ? "Published" : "Save failed"}
                    </span>
                  </div>
                )}
              </div>

              {/* Right — actions */}
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <a
                  href={`/${slug}`}
                  target="_blank"
                  rel="noreferrer"
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "#fff"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "rgba(255,255,255,0.55)"; }}
                  style={{ color: "rgba(255,255,255,0.55)", fontSize: 12, fontWeight: 500, textDecoration: "none", padding: "5px 10px", borderRadius: 6, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", gap: 5, transition: "all 0.15s" }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                  Preview
                </a>
                <button
                  onClick={logout}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.1)"; e.currentTarget.style.color = "#fca5a5"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "rgba(255,255,255,0.45)"; }}
                  style={{ background: "rgba(255,255,255,0.05)", border: "none", color: "rgba(255,255,255,0.45)", padding: "5px 10px", borderRadius: 6, cursor: "pointer", fontSize: 12, fontWeight: 500, transition: "all 0.15s" }}
                >
                  Sign out
                </button>
                <div style={{ width: 1, height: 18, background: "rgba(255,255,255,0.1)", margin: "0 2px" }} />
                {/* Puck's publish button */}
                <div>{actions}</div>
              </div>
            </div>
          ),
        }}
      />
    </div>
  );
}
