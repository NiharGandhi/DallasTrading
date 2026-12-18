import PageSeo, {PageSeoValues} from "./PageSeo";
import Studio from "./Studio";
import { useSelector } from "react-redux";
import { IStore } from "../../utils/models/store.model";
import logoDefault from "../../images/Dallas_logo_2.png";
import PageThumbnail from "./PageThumbnail";
import ui from "./Pages.module.css";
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
  const [canManage, setManage] = useState(false);
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem("dt_editor_token"));
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) { setChecking(false); return; }
    fetch(`${CMS_URL}/api/users/me`, { headers: { Authorization: `JWT ${token}` } })
      .then(async (r) => { const user = r.ok ? (await r.json()).user : null;
        setManage(["admin","super-admin"].includes(user?.role));
        if (!user) { setToken(null); sessionStorage.removeItem("dt_editor_token"); } })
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
    setManage(["admin","super-admin"].includes(data.user?.role));
    setToken(t);
    return true;
  };

  const logout = () => { sessionStorage.removeItem("dt_editor_token"); setToken(null); };

  return { canManage, token, checking, error, login, logout };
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



// These routes still render built-in content if their CMS document is removed.
const builtInPages = new Set([
  "home", "about", "management", "certificates", "our-products",
  "our-projects", "news", "contact-us", "career-opportunities",
]);

function PageSelector({ canManage, token, onSelect, logout }: { canManage: boolean; token: string; onSelect: (slug: string, id: number) => void; logout: () => void }) {
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSlug, setNewSlug] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const logo = useSelector((state: IStore) => state.siteSettings.settings?.headerLogo);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const visible = pages.filter(p => (p.title + " /" + p.slug).toLowerCase().includes(query.trim().toLowerCase()));

  const [deleting, setDeleting] = useState<number | null>(null);
  const [notice, setNotice] = useState("");

  async function deletePage({ id, title, slug }: { id: number; title: string; slug: string }) {
    if (!canManage || deleting !== null || builtInPages.has(slug)) return;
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
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => setPages(d.docs ?? []))
      .catch(() => setNotice("Unable to load pages. Refresh to try again."))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { loadPages(); }, [loadPages]);

  const createPage = async () => {
    if (!newSlug || !newTitle) return;
    if (newSlug === "chatbot") return setNotice("Choose another slug. Chatbot is reserved for Studio.");
    setCreating(true);
    try {
      const res = await fetch(`${CMS_URL}/api/pages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `JWT ${token}` },
        body: JSON.stringify({ title: newTitle.trim(), slug: newSlug, sections: [] }),
      });
      if (!res.ok) {
        setNotice("Could not create the page. Check the address is unique and you have permission.");
        return;
      }
      const { doc } = await res.json();
      onSelect(doc.slug, doc.id);
    } catch {
      setNotice("Unable to reach the CMS. Refresh and try again.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className={ui.dashboard}>
      <div className={ui.bar}>
        <img src={logo || logoDefault} alt="" />
        <strong>Dallas Trading</strong>
        <span>Website editor</span>
        {canManage && <a style={{color:"#003c75",marginLeft:"auto"}} href="/editor/chatbot">Chatbot Studio ↗</a>}
        <button onClick={logout}>Sign out</button>
      </div>
      <div>
        <div className={ui.heading}>
          <div>
            <h1>Website pages</h1>
            <p>Select a page to edit its layout and content.</p>
          </div>
          <button className={ui.primary} aria-expanded={showForm} onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "+ New page"}
          </button>
        </div>
        {showForm && <form onSubmit={e => { e.preventDefault(); void createPage(); }}>
          <label>Page title<input autoFocus required placeholder="Our services" value={newTitle} onChange={e=>setNewTitle(e.target.value)} /></label>
          <label>Page address<input required placeholder="our-services" value={newSlug}
            onChange={e=>setNewSlug(e.target.value.toLowerCase().replace(/\s+/g,"-").replace(/[^a-z0-9-]/g,""))} /></label>
          <button className={ui.primary} disabled={creating || !newTitle.trim() || !newSlug}>{creating ? "Creating…" : "Create page"}</button>
        </form>}
        {notice && <p role="status" className={ui.notice}>{notice}</p>}
        <div className={ui.tools}>
          <strong>{loading ? "Loading pages…" : visible.length + (visible.length === 1 ? " page" : " pages")}</strong>
          <input type="search" aria-label="Search pages" placeholder="Search by title or address" value={query} onChange={e=>setQuery(e.target.value)} />
        </div>
        <div className={ui.grid}>
          {visible.map(p => {
            const layout = pageLayout(p);
            const count = layout?.content?.length || 0;
            return <article key={p.id}>
              <button className={ui.card} disabled={deleting === p.id} aria-label={`Edit ${p.title}`} onClick={()=>onSelect(p.slug,p.id)}>
                <PageThumbnail layout={layout} />
                <strong>{p.title}</strong>
                <span>/{p.slug}</span>
                <b>Edit →</b>
              </button>
              <div className={ui.actions}>
                <span>{count ? count + (count === 1 ? " section" : " sections") : "Blank layout"}</span>
                {canManage && !builtInPages.has(p.slug) && <button aria-label={`Delete ${p.title}`} disabled={deleting !== null} onClick={()=>void deletePage(p)}>
                  {deleting === p.id ? "Deleting…" : "Delete"}
                </button>}
                <a href={"/"+encodeURIComponent(p.slug)} target="_blank" rel="noreferrer" aria-label={`View ${p.title} in a new tab`}>View page ↗</a>
              </div>
            </article>;
          })}
        </div>
        {!loading && !visible.length && <p>{query ? "No matching pages. Try another title or address." : "No pages available."}</p>}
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
  const { canManage, token, checking, error, login, logout } = useAuth();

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
  const [seoOpen,setSeoOpen] = useState(false);
  const [seoBase,setSeoBase] = useState<PageSeoValues>({});
  const [seoPatch,setSeoPatch] = useState<PageSeoValues>({});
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
    if (!slug || slug === "chatbot" || !signedIn) return;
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
        setSeoBase({...page,seoImage:page.seoImage?.id ?? page.seoImage});
        setSeoPatch({});
        setSeoOpen(false);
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
        body: JSON.stringify({ puckLayout: data, ...seoPatch }),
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
      if (res.ok) {
        setSeoBase(previous=>({...previous,...seoPatch}));
        setSeoPatch(previous=>previous===seoPatch ? {} : previous);
      }
      setFailure(`Publish failed (${res.status})`);
      setSaveStatus(res.ok ? "saved" : "error");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch {
      setFailure("Unable to reach CMS");
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 3000);
    }
  }, [pageId, token, seoPatch]);

  if (checking) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#888" }}>Loading…</div>;
  if (!token) return <LoginForm onLogin={login} error={error} />;

  if (slug === "chatbot" && !canManage) return <div className={ui.dashboard}>
    <div><h1>Chatbot Studio requires administrator access</h1><a href="/editor">Back to pages</a></div>
  </div>;
  if (slug === "chatbot") return <>
    <Studio token={token} expired={()=>setReauth(true)} />
    {reauth && <LoginForm error={error || "Sign in again to publish your edits."} onLogin={async (email,password)=>{
      if (await login(email,password)) setReauth(false);
    }}/>}
  </>;
  if (!slug) {
    return (
      <PageSelector
        canManage={canManage}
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
              <button type="button" onClick={()=>setSeoOpen(true)}>SEO</button>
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
      {seoOpen && <PageSeo value={{...seoBase,...seoPatch}} title={pageTitle} slug={slug} token={token}
        close={()=>setSeoOpen(false)} apply={patch=>setSeoPatch(previous=>({...previous,...patch}))} />}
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
