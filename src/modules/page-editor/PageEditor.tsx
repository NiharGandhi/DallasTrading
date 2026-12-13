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

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", background: "#f4f6f8" }}>
      <div style={{ background: "white", borderRadius: 12, padding: "48px 40px", width: 380, boxShadow: "0 4px 24px rgba(0,0,0,0.12)" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: "#1a2a4a", margin: 0 }}>Dallas Trading</h1>
          <p style={{ color: "#888", marginTop: 8, fontSize: 14 }}>Page Editor — Admin Login</p>
        </div>
        {error && (
          <div style={{ background: "#fdeaea", color: "#c0392b", padding: "10px 14px", borderRadius: 6, marginBottom: 20, fontSize: 14 }}>{error}</div>
        )}
        <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#444", marginBottom: 6 }}>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onLogin(email, password)}
          style={{ width: "100%", padding: "10px 14px", borderRadius: 6, border: "1px solid #ddd", fontSize: 15, marginBottom: 20, boxSizing: "border-box" }}
          placeholder="admin@dallastrading.net"
          autoFocus
        />
        <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#444", marginBottom: 6 }}>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onLogin(email, password)}
          style={{ width: "100%", padding: "10px 14px", borderRadius: 6, border: "1px solid #ddd", fontSize: 15, marginBottom: 24, boxSizing: "border-box" }}
          placeholder="••••••••"
        />
        <button
          onClick={() => onLogin(email, password)}
          style={{ width: "100%", padding: "12px", background: "#1a2a4a", color: "white", border: "none", borderRadius: 6, fontSize: 16, fontWeight: 600, cursor: "pointer" }}
        >
          Sign In
        </button>
        <p style={{ textAlign: "center", marginTop: 20, fontSize: 13, color: "#888" }}>
          Use your Payload CMS admin credentials.
        </p>
      </div>
    </div>
  );
}

// ─── Page Selector ────────────────────────────────────────────────────────────

function PageSelector({ token, onSelect, logout }: { token: string; onSelect: (slug: string, id: number) => void; logout: () => void }) {
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSlug, setNewSlug] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [creating, setCreating] = useState(false);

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

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "#f4f6f8", overflowY: "auto", padding: "40px 5%" }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "#1a2a4a", margin: 0 }}>Page Editor</h1>
          <button onClick={logout} style={{ background: "transparent", border: "1px solid #ccc", color: "#666", padding: "6px 14px", borderRadius: 6, cursor: "pointer", fontSize: 13 }}>Logout</button>
        </div>
        <p style={{ color: "#666", marginBottom: 32 }}>Select a page to edit, or create a new one.</p>

        <div style={{ background: "white", borderRadius: 10, padding: 28, marginBottom: 28, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
          <h3 style={{ color: "#1a2a4a", marginBottom: 20, fontSize: 16 }}>Create New Page</h3>
          <div style={{ display: "flex", gap: 12 }}>
            <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Page Title (e.g. About Us)" style={{ flex: 2, padding: "10px 14px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14 }} />
            <input value={newSlug} onChange={(e) => setNewSlug(e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""))} placeholder="URL slug (e.g. about-us)" style={{ flex: 2, padding: "10px 14px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14 }} />
            <button onClick={createPage} disabled={creating || !newSlug || !newTitle} style={{ padding: "10px 20px", background: "#c8a84b", color: "white", border: "none", borderRadius: 6, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>
              {creating ? "Creating…" : "+ Create"}
            </button>
          </div>
        </div>

        <div style={{ background: "white", borderRadius: 10, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", overflow: "hidden" }}>
          <div style={{ padding: "20px 28px 12px", borderBottom: "1px solid #f0f0f0" }}>
            <h3 style={{ color: "#1a2a4a", fontSize: 16, margin: 0 }}>Existing Pages</h3>
          </div>
          {loading ? (
            <div style={{ padding: 28, color: "#888" }}>Loading pages…</div>
          ) : pages.length === 0 ? (
            <div style={{ padding: 28, color: "#888" }}>No pages yet. Create one above.</div>
          ) : (
            pages.map((p) => (
              <div key={p.id} onClick={() => onSelect(p.slug, p.id)} style={{ padding: "16px 28px", borderBottom: "1px solid #f8f8f8", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", transition: "background 0.15s" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#f8f9fa")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <div>
                  <span style={{ fontWeight: 600, color: "#1a2a4a" }}>{p.title}</span>
                  <span style={{ marginLeft: 12, fontSize: 13, color: "#888" }}>/{p.slug}</span>
                  {p.puckLayout && <span style={{ marginLeft: 12, fontSize: 11, background: "#e8f5e9", color: "#2e7d32", padding: "2px 8px", borderRadius: 10, fontWeight: 600 }}>Puck ✓</span>}
                </div>
                <span style={{ color: "#c8a84b", fontWeight: 600, fontSize: 14 }}>Edit →</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Editor ──────────────────────────────────────────────────────────────

export default function PageEditor() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const { token, checking, error, login, logout } = useAuth();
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

  const statusLabel = { idle: "", saving: "Saving…", saved: "✓ Saved!", error: "⚠ Save failed" }[saveStatus];

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "white", display: "flex", flexDirection: "column" }}>
      {/* Top bar */}
      <div style={{ background: "#1a2a4a", color: "white", padding: "10px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button onClick={() => navigate("/editor")} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.3)", color: "white", padding: "5px 14px", borderRadius: 4, cursor: "pointer", fontSize: 13 }}>← Pages</button>
          <span style={{ fontWeight: 600 }}>{pageTitle}</span>
          <span style={{ opacity: 0.5, fontSize: 13 }}>/{slug}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {statusLabel && (
            <span style={{ fontSize: 13, color: saveStatus === "error" ? "#ff8080" : "#90ee90" }}>{statusLabel}</span>
          )}
          <a href={`/${slug}`} target="_blank" rel="noreferrer" style={{ color: "rgba(255,255,255,0.7)", fontSize: 13, textDecoration: "none" }}>View Page ↗</a>
          <button onClick={logout} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.3)", color: "white", padding: "5px 14px", borderRadius: 4, cursor: "pointer", fontSize: 13 }}>Logout</button>
        </div>
      </div>

      {/* Puck editor */}
      <div style={{ flex: 1, overflow: "hidden" }}>
        <Puck
          config={puckConfig}
          data={puckData}
          onPublish={handlePublish}
        />
      </div>
    </div>
  );
}
