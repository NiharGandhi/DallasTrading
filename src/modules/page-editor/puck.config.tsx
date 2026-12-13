import React, { useEffect, useState } from "react";
import type { Config } from "@measured/puck";
import CountUp from "react-countup";
import { getPartners, getNewsArticles, getTeamMembers, STRAPI_URL } from "../../services/strapiService";
import { Link } from "react-router-dom";

// ─── Shared style helpers ──────────────────────────────────────────────────────

const section = (bg = "#fff", py = "60px", px = "5%"): React.CSSProperties => ({
  backgroundColor: bg,
  padding: `${py} ${px}`,
  width: "100%",
  boxSizing: "border-box",
});

const shadowHeading = (word1: string, word2: string) => (
  <div style={{ textAlign: "center", marginBottom: 40 }}>
    <h2 style={{ fontSize: 36, fontWeight: 700, color: "#1a2a4a", margin: 0 }}>
      {word1} <span style={{ color: "#c8a84b" }}>{word2}</span>
    </h2>
  </div>
);

// ─── Block: Hero Carousel ─────────────────────────────────────────────────────

type HeroSlide = {
  image: string;
  title: string;
  subtitle: string;
  extraText: string;
};

const HeroCarouselBlock: React.FC<{
  slides: HeroSlide[];
  height: string;
  overlayOpacity: number;
}> = ({ slides = [], height = "500px", overlayOpacity = 50 }) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!slides.length) return;
    const timer = setInterval(() => setCurrent((c) => (c + 1) % slides.length), 8000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (!slides.length)
    return (
      <div style={{ height, background: "#1a2a4a", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 18 }}>
        Add slides using the right panel →
      </div>
    );

  const slide = slides[current];
  return (
    <div style={{ position: "relative", height, overflow: "hidden", background: "#1a2a4a" }}>
      {slide.image && (
        <img src={slide.image} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: overlayOpacity / 100 }} />
      )}
      <div style={{ position: "relative", zIndex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 8%", color: "white" }}>
        <h1 style={{ fontSize: "clamp(24px, 4vw, 48px)", fontWeight: 700, margin: 0, lineHeight: 1.2 }}>{slide.title}</h1>
        <p style={{ fontSize: "clamp(14px, 2vw, 20px)", margin: "16px 0 8px", opacity: 0.9 }}>{slide.subtitle}</p>
        <p style={{ fontSize: "clamp(13px, 1.5vw, 17px)", opacity: 0.75 }}>{slide.extraText}</p>
      </div>
      <div style={{ position: "absolute", bottom: 20, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 8, zIndex: 2 }}>
        {slides.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} style={{ width: 10, height: 10, borderRadius: "50%", border: "none", cursor: "pointer", padding: 0, background: i === current ? "white" : "rgba(255,255,255,0.4)" }} />
        ))}
      </div>
    </div>
  );
};

// ─── Block: Stats / About Us ──────────────────────────────────────────────────

type StatItem = { count: number; suffix: string; label: string };

const StatsSectionBlock: React.FC<{
  heading: string;
  stats: StatItem[];
  backgroundColor: string;
  textColor: string;
}> = ({ heading = "About Us", stats = [], backgroundColor = "#f4f6f8", textColor = "#1a2a4a" }) => (
  <div style={section(backgroundColor, "60px")}>
    <div style={{ textAlign: "center", marginBottom: 40 }}>
      <h2 style={{ fontSize: 32, fontWeight: 700, color: textColor, borderBottom: `3px solid #c8a84b`, display: "inline-block", paddingBottom: 8 }}>{heading}</h2>
    </div>
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 40 }}>
      {stats.map((s, i) => (
        <div key={i} style={{ textAlign: "center", minWidth: 150 }}>
          <div style={{ fontSize: 52, fontWeight: 800, color: textColor, lineHeight: 1 }}>
            <CountUp enableScrollSpy scrollSpyOnce end={s.count} duration={5} />
            {s.suffix}
          </div>
          <div style={{ fontSize: 15, color: textColor, opacity: 0.75, marginTop: 8 }}>{s.label}</div>
        </div>
      ))}
    </div>
  </div>
);

// ─── Block: Tribute / Profile ─────────────────────────────────────────────────

type TributeParagraph = { text: string };

const TributeSectionBlock: React.FC<{
  heading: string;
  photoUrl: string;
  photoAlt: string;
  paragraphs: TributeParagraph[];
  backgroundColor: string;
  textColor: string;
}> = ({ heading = "A Tribute of Respect", photoUrl = "", photoAlt = "", paragraphs = [], backgroundColor = "#1a2a4a", textColor = "#ffffff" }) => (
  <div style={section(backgroundColor, "60px")}>
    <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", gap: 48, alignItems: "flex-start", flexWrap: "wrap" }}>
      {photoUrl && (
        <img src={photoUrl} alt={photoAlt} style={{ width: 220, height: 260, objectFit: "cover", borderRadius: 4, flexShrink: 0 }} />
      )}
      <div style={{ flex: 1, minWidth: 260 }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, color: textColor, marginBottom: 24, textTransform: "uppercase", letterSpacing: 1 }}>{heading}</h2>
        {paragraphs.map((p, i) => (
          <p key={i} style={{ color: textColor, opacity: 0.9, lineHeight: 1.7, marginBottom: 14, fontSize: 15 }}>{p.text}</p>
        ))}
      </div>
    </div>
  </div>
);

// ─── Block: Text Section ──────────────────────────────────────────────────────

const TextSectionBlock: React.FC<{
  heading: string;
  body: string;
  backgroundColor: string;
  textColor: string;
  alignment: "left" | "center" | "right";
  paddingY: string;
  maxWidth: string;
}> = ({ heading = "", body = "", backgroundColor = "#ffffff", textColor = "#333333", alignment = "left", paddingY = "60px", maxWidth = "800px" }) => (
  <div style={section(backgroundColor, paddingY)}>
    <div style={{ maxWidth, margin: "0 auto", textAlign: alignment }}>
      {heading && <h2 style={{ fontSize: 32, fontWeight: 700, color: textColor, marginBottom: 20 }}>{heading}</h2>}
      {body && <p style={{ fontSize: 16, lineHeight: 1.8, color: textColor, whiteSpace: "pre-wrap" }}>{body}</p>}
    </div>
  </div>
);

// ─── Block: Image Banner ──────────────────────────────────────────────────────

const ImageBannerBlock: React.FC<{
  imageUrl: string;
  overlayHeading: string;
  overlaySubtext: string;
  overlayColor: string;
  height: string;
  contentAlignment: "left" | "center" | "right";
}> = ({ imageUrl = "", overlayHeading = "", overlaySubtext = "", overlayColor = "rgba(0,0,0,0.5)", height = "400px", contentAlignment = "center" }) => (
  <div style={{ position: "relative", height, overflow: "hidden", background: "#ccc" }}>
    {imageUrl && <img src={imageUrl} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
    <div style={{ position: "absolute", inset: 0, background: overlayColor }} />
    <div style={{ position: "relative", zIndex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: contentAlignment === "center" ? "center" : contentAlignment === "right" ? "flex-end" : "flex-start", padding: "0 8%", textAlign: contentAlignment }}>
      {overlayHeading && <h2 style={{ color: "white", fontSize: "clamp(22px, 4vw, 48px)", fontWeight: 700, margin: 0 }}>{overlayHeading}</h2>}
      {overlaySubtext && <p style={{ color: "white", fontSize: "clamp(14px, 2vw, 20px)", marginTop: 12, opacity: 0.9 }}>{overlaySubtext}</p>}
    </div>
  </div>
);

// ─── Block: Office Cards ──────────────────────────────────────────────────────

type Office = { name: string; address: string; phone: string; fax: string; email: string; mapUrl: string };

const OfficesSectionBlock: React.FC<{
  heading: string;
  offices: Office[];
  backgroundColor: string;
}> = ({ heading = "Our Offices", offices = [], backgroundColor = "#f4f6f8" }) => (
  <div style={section(backgroundColor, "60px")}>
    {shadowHeading(heading.split(" ")[0], heading.split(" ").slice(1).join(" ") || "")}
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "center" }}>
      {offices.map((o, i) => (
        <div key={i} style={{ background: "white", borderRadius: 8, padding: "28px 24px", minWidth: 260, flex: "1 1 260px", maxWidth: 320, boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
          <h3 style={{ color: "#1a2a4a", fontWeight: 700, marginBottom: 16, fontSize: 18 }}>{o.name}</h3>
          {o.address && <p style={{ fontSize: 14, color: "#555", lineHeight: 1.6, marginBottom: 10 }}>📍 {o.address}</p>}
          {o.phone && <p style={{ fontSize: 14, color: "#555", marginBottom: 6 }}>📞 {o.phone}</p>}
          {o.fax && <p style={{ fontSize: 14, color: "#555", marginBottom: 6 }}>📠 {o.fax}</p>}
          {o.email && <p style={{ fontSize: 14, color: "#c8a84b", marginBottom: 6 }}>✉️ {o.email}</p>}
          {o.mapUrl && (
            <iframe src={o.mapUrl} title={o.name} style={{ width: "100%", height: 180, border: "none", borderRadius: 4, marginTop: 12 }} loading="lazy" />
          )}
        </div>
      ))}
    </div>
  </div>
);

// ─── Block: Partners (auto-loads from CMS) ────────────────────────────────────

const PartnersSectionBlock: React.FC<{ heading1: string; heading2: string; subtitle: string; backgroundColor: string }> = ({
  heading1 = "Our", heading2 = "Partners", subtitle = "Authorized Distributors of Leading Global Brands", backgroundColor = "#ffffff"
}) => {
  const [partners, setPartners] = useState<any[]>([]);
  useEffect(() => { getPartners().then(setPartners).catch(() => {}); }, []);
  return (
    <div style={section(backgroundColor, "60px")}>
      {shadowHeading(heading1, heading2)}
      {subtitle && <p style={{ textAlign: "center", color: "#666", marginBottom: 32, fontSize: 15 }}>{subtitle}</p>}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20 }}>
        {partners.map((p) => (
          <div key={p.id} style={{ width: 160, height: 100, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "white", border: "1px solid #eee", borderRadius: 8, padding: 12, gap: 8 }}>
            {p.logoUrl ? (
              <img src={p.logoUrl} alt={p.name} style={{ maxWidth: 120, maxHeight: 60, objectFit: "contain" }} />
            ) : (
              <span style={{ fontSize: 13, fontWeight: 600, color: "#1a2a4a", textAlign: "center" }}>{p.name}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Block: Recent News (auto-loads from CMS) ─────────────────────────────────

const RecentNewsSectionBlock: React.FC<{ heading1: string; heading2: string; subtitle: string; limit: number; backgroundColor: string }> = ({
  heading1 = "Recent", heading2 = "News", subtitle = "Stay Updated with Our Latest Announcements", limit = 3, backgroundColor = "#f4f6f8"
}) => {
  const [news, setNews] = useState<any[]>([]);
  useEffect(() => { getNewsArticles().then((all) => setNews(all.slice(0, limit))).catch(() => {}); }, [limit]);
  return (
    <div style={section(backgroundColor, "60px")}>
      {shadowHeading(heading1, heading2)}
      {subtitle && <p style={{ textAlign: "center", color: "#666", marginBottom: 32, fontSize: 15 }}>{subtitle}</p>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "center" }}>
        {news.map((n) => (
          <div key={n.id} style={{ width: 320, background: "white", borderRadius: 8, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
            {n.mainImage && <img src={n.mainImage} alt={n.title} style={{ width: "100%", height: 180, objectFit: "cover" }} />}
            <div style={{ padding: "20px 20px 24px" }}>
              <p style={{ fontSize: 13, color: "#888", marginBottom: 8 }}>{n.date ? new Date(n.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : ""}</p>
              <p style={{ fontSize: 14, color: "#444", lineHeight: 1.6, marginBottom: 16 }}>{n.tagline}</p>
              <Link to={`/news/${n.id}`} style={{ color: "#c8a84b", fontWeight: 600, fontSize: 14, textDecoration: "none" }}>Read More →</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Block: Spacer ────────────────────────────────────────────────────────────

const SpacerBlock: React.FC<{ height: number; backgroundColor: string }> = ({ height = 40, backgroundColor = "transparent" }) => (
  <div style={{ height, backgroundColor, width: "100%" }} />
);

// ─── Block: Call To Action ────────────────────────────────────────────────────

const CtaBlock: React.FC<{ heading: string; subtext: string; buttonLabel: string; buttonLink: string; backgroundColor: string; buttonColor: string }> = ({
  heading = "Get In Touch", subtext = "Contact our team today", buttonLabel = "Contact Us", buttonLink = "/contact-us", backgroundColor = "#1a2a4a", buttonColor = "#c8a84b"
}) => (
  <div style={{ ...section(backgroundColor, "60px"), textAlign: "center" }}>
    <h2 style={{ color: "white", fontSize: 32, fontWeight: 700, marginBottom: 12 }}>{heading}</h2>
    {subtext && <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 16, marginBottom: 32 }}>{subtext}</p>}
    <a href={buttonLink} style={{ display: "inline-block", background: buttonColor, color: "white", fontWeight: 700, fontSize: 16, padding: "14px 40px", borderRadius: 4, textDecoration: "none", letterSpacing: 0.5 }}>{buttonLabel}</a>
  </div>
);

// ─── Block: Products Grid Preview ─────────────────────────────────────────────

const ProductsPreviewBlock: React.FC<{ heading1: string; heading2: string; subtitle: string; buttonLabel: string; backgroundColor: string }> = ({
  heading1 = "Our", heading2 = "Products", subtitle = "Browse our complete range of electrical solutions", buttonLabel = "View All Products", backgroundColor = "#ffffff"
}) => (
  <div style={{ ...section(backgroundColor, "60px"), textAlign: "center" }}>
    {shadowHeading(heading1, heading2)}
    {subtitle && <p style={{ color: "#666", fontSize: 15, marginBottom: 32 }}>{subtitle}</p>}
    <a href="/our-products" style={{ display: "inline-block", background: "#1a2a4a", color: "white", fontWeight: 600, padding: "12px 32px", borderRadius: 4, textDecoration: "none" }}>{buttonLabel}</a>
  </div>
);

// ─── Block: Team Section (auto-loads from CMS) ───────────────────────────────

const TeamSectionBlock: React.FC<{
  heading1: string; heading2: string; subtitle: string; backgroundColor: string;
}> = ({ heading1 = "Our", heading2 = "Team", subtitle = "Meet the people behind Dallas Trading", backgroundColor = "#ffffff" }) => {
  const [team, setTeam] = useState<any[]>([]);
  useEffect(() => { getTeamMembers().then(setTeam).catch(() => {}); }, []);
  return (
    <div style={section(backgroundColor, "60px")}>
      {shadowHeading(heading1, heading2)}
      {subtitle && <p style={{ textAlign: "center", color: "#666", marginBottom: 40, fontSize: 15 }}>{subtitle}</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 32, maxWidth: 900, margin: "0 auto" }}>
        {team.map((person) => (
          <div key={person.id} style={{ display: "flex", gap: 32, alignItems: "flex-start", background: "white", borderRadius: 10, padding: 28, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", flexWrap: "wrap" }}>
            {person.image && (
              <img src={person.image} alt={person.altTextForImg} style={{ width: 120, height: 140, objectFit: "cover", borderRadius: 6, flexShrink: 0 }} />
            )}
            <div style={{ flex: 1, minWidth: 200 }}>
              <h3 style={{ color: "#1a2a4a", fontSize: 20, fontWeight: 700, margin: "0 0 4px" }}>{person.name}</h3>
              <p style={{ color: "#c8a84b", fontWeight: 600, fontSize: 14, margin: "0 0 12px" }}>{person.position}</p>
              {person.bio && <p style={{ color: "#555", lineHeight: 1.7, fontSize: 14 }}>{person.bio}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Block: Contact Form Section ──────────────────────────────────────────────

const ContactFormBlock: React.FC<{
  heading: string; subtext: string; backgroundColor: string;
}> = ({ heading = "Send Us a Message", subtext = "For general enquiries please contact us using the form below.", backgroundColor = "#ffffff" }) => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", message: "", answer: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [msg, setMsg] = useState("");

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.message) { setStatus("error"); setMsg("Please fill in Name, Email, and Message."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setStatus("error"); setMsg("Please enter a valid email address."); return; }
    if (form.answer !== "9") { setStatus("error"); setMsg("Incorrect answer to the equation. Please try again."); return; }
    setStatus("sending");
    try {
      const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiUrl}/api/send-contact-form`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, phone: form.phone, companyName: form.company, message: form.message, country: "Dubai" }),
      });
      if (res.ok) { setStatus("success"); setMsg("Thank you! We'll get back to you within 24 hours."); setForm({ name: "", email: "", phone: "", company: "", message: "", answer: "" }); }
      else { setStatus("error"); setMsg("Failed to send. Please email us directly at info@dallastrading.net"); }
    } catch { setStatus("error"); setMsg("Failed to send. Please email us directly at info@dallastrading.net"); }
  };

  const input = (placeholder: string, value: string, key: keyof typeof form, type = "text") => (
    <input type={type} placeholder={placeholder} value={value} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
      style={{ width: "100%", padding: "12px 14px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14, boxSizing: "border-box" as const, marginBottom: 14 }} />
  );

  return (
    <div style={section(backgroundColor, "60px")}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, color: "#1a2a4a", marginBottom: 8 }}>{heading}</h2>
        {subtext && <p style={{ color: "#666", marginBottom: 28, fontSize: 15 }}>{subtext}</p>}
        {msg && (
          <div style={{ padding: "12px 16px", borderRadius: 6, marginBottom: 20, fontSize: 14, background: status === "success" ? "#d4edda" : "#f8d7da", color: status === "success" ? "#155724" : "#721c24", border: `1px solid ${status === "success" ? "#c3e6cb" : "#f5c6cb"}` }}>
            {msg}
          </div>
        )}
        {input("Name *", form.name, "name")}
        {input("Email *", form.email, "email", "email")}
        {input("Phone", form.phone, "phone", "tel")}
        {input("Company Name", form.company, "company")}
        <textarea placeholder="Message *" value={form.message} rows={5} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
          style={{ width: "100%", padding: "12px 14px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14, boxSizing: "border-box", marginBottom: 14, resize: "vertical" }} />
        <p style={{ fontSize: 13, color: "#555", marginBottom: 8 }}>To prove you are human, solve: 23 − 14 = ?</p>
        {input("Your answer", form.answer, "answer", "number")}
        <button onClick={handleSubmit} disabled={status === "sending"}
          style={{ width: "100%", padding: "14px", background: "#1a2a4a", color: "white", border: "none", borderRadius: 6, fontSize: 16, fontWeight: 600, cursor: status === "sending" ? "not-allowed" : "pointer", opacity: status === "sending" ? 0.7 : 1 }}>
          {status === "sending" ? "Sending…" : "Send Message"}
        </button>
      </div>
    </div>
  );
};

// ─── Puck Config ──────────────────────────────────────────────────────────────

export const puckConfig: Config = {
  root: {
    fields: {
      title: { type: "text", label: "Page Title" },
    },
    defaultProps: { title: "New Page" },
    render: ({ children, title }: any) => <div data-page-title={title}>{children}</div>,
  },

  components: {
    HeroCarousel: {
      label: "🖼 Hero Carousel (Slider)",
      fields: {
        slides: {
          type: "array",
          label: "Slides",
          arrayFields: {
            image: { type: "text", label: "Image URL (paste from Media library)" },
            title: { type: "text", label: "Main Headline" },
            subtitle: { type: "text", label: "Subtitle" },
            extraText: { type: "text", label: "Extra Text (smaller, below subtitle)" },
          },
          defaultItemProps: { image: "", title: "Your Headline Here", subtitle: "Your subtitle", extraText: "" },
        },
        height: { type: "text", label: "Height (e.g. 500px, 70vh)" },
        overlayOpacity: { type: "number", label: "Image Opacity % (0=hidden, 100=full)" },
      },
      defaultProps: {
        slides: [
          { image: "", title: "Electrical Products & Industrial Solutions", subtitle: "for Commercial Projects — Powering UAE's Infrastructure Since 1995", extraText: "30+ Years of Excellence in Electrical Industrial Solutions" },
          { image: "", title: "23 High Caliber Professionals", subtitle: "delivering techno-commercial excellence across the region.", extraText: "Trusted by 1,000+ Customers Across 10+ Countries" },
          { image: "", title: "1st ISO 9001:2008 Certified", subtitle: "Electrical Trading Company in U.A.E", extraText: "Quality Assured Products from 150+ Global Suppliers" },
        ],
        height: "500px",
        overlayOpacity: 50,
      },
      render: HeroCarouselBlock as any,
    },

    StatsSection: {
      label: "📊 Statistics / About Us",
      fields: {
        heading: { type: "text", label: "Section Heading" },
        backgroundColor: { type: "text", label: "Background Color (hex)" },
        textColor: { type: "text", label: "Text Color (hex)" },
        stats: {
          type: "array",
          label: "Stats",
          arrayFields: {
            count: { type: "number", label: "Number (e.g. 1000)" },
            suffix: { type: "text", label: "Suffix (e.g. +, %)" },
            label: { type: "text", label: "Label (e.g. Customers Served)" },
          },
          defaultItemProps: { count: 100, suffix: "+", label: "New Stat" },
        },
      },
      defaultProps: {
        heading: "About Us",
        backgroundColor: "#f4f6f8",
        textColor: "#1a2a4a",
        stats: [
          { count: 1000, suffix: "+", label: "Customers Served" },
          { count: 10, suffix: "+", label: "Countries in Operation" },
          { count: 200, suffix: "+", label: "Products Catalogue" },
          { count: 150, suffix: "+", label: "Suppliers Across Globe" },
        ],
      },
      render: StatsSectionBlock as any,
    },

    TributeSection: {
      label: "🕊 Person Tribute / Profile",
      fields: {
        heading: { type: "text", label: "Heading (e.g. A Tribute of Respect)" },
        photoUrl: { type: "text", label: "Photo URL (paste from Media library)" },
        photoAlt: { type: "text", label: "Photo Description (accessibility)" },
        backgroundColor: { type: "text", label: "Background Color (hex)" },
        textColor: { type: "text", label: "Text Color (hex)" },
        paragraphs: {
          type: "array",
          label: "Paragraphs",
          arrayFields: {
            text: { type: "textarea", label: "Paragraph Text" },
          },
          defaultItemProps: { text: "Add your paragraph text here." },
        },
      },
      defaultProps: {
        heading: "A Tribute of Respect",
        photoUrl: "",
        photoAlt: "",
        backgroundColor: "#1a2a4a",
        textColor: "#ffffff",
        paragraphs: [
          { text: "We deeply mourn the passing of Dr. Robert Ehrlich." },
          { text: "Our heartfelt condolences to his family and everyone at PCE." },
          { text: "We honour his significant contributions to PCE and the electrical industry." },
        ],
      },
      render: TributeSectionBlock as any,
    },

    TextSection: {
      label: "📝 Text Section",
      fields: {
        heading: { type: "text", label: "Heading (optional)" },
        body: { type: "textarea", label: "Body Text" },
        backgroundColor: { type: "text", label: "Background Color (hex)" },
        textColor: { type: "text", label: "Text Color (hex)" },
        alignment: {
          type: "radio",
          label: "Text Alignment",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
        },
        paddingY: { type: "text", label: "Top & Bottom Padding (e.g. 60px)" },
        maxWidth: { type: "text", label: "Max Content Width (e.g. 800px)" },
      },
      defaultProps: { heading: "", body: "Your text here...", backgroundColor: "#ffffff", textColor: "#333333", alignment: "left", paddingY: "60px", maxWidth: "800px" },
      render: TextSectionBlock as any,
    },

    ImageBanner: {
      label: "🖼 Image Banner",
      fields: {
        imageUrl: { type: "text", label: "Image URL (paste from Media library)" },
        overlayHeading: { type: "text", label: "Heading over image (optional)" },
        overlaySubtext: { type: "text", label: "Subtext over image (optional)" },
        overlayColor: { type: "text", label: "Overlay Color (e.g. rgba(0,0,0,0.5))" },
        height: { type: "text", label: "Height (e.g. 400px, 60vh)" },
        contentAlignment: {
          type: "radio",
          label: "Content Alignment",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
        },
      },
      defaultProps: { imageUrl: "", overlayHeading: "", overlaySubtext: "", overlayColor: "rgba(0,0,0,0.5)", height: "400px", contentAlignment: "center" },
      render: ImageBannerBlock as any,
    },

    OfficesSection: {
      label: "📍 Office Locations",
      fields: {
        heading: { type: "text", label: "Section Heading" },
        backgroundColor: { type: "text", label: "Background Color (hex)" },
        offices: {
          type: "array",
          label: "Offices",
          arrayFields: {
            name: { type: "text", label: "Office Name (e.g. Dubai)" },
            address: { type: "textarea", label: "Full Address" },
            phone: { type: "text", label: "Phone Number" },
            fax: { type: "text", label: "Fax Number" },
            email: { type: "text", label: "Email Address" },
            mapUrl: { type: "text", label: "Google Maps Embed URL" },
          },
          defaultItemProps: { name: "Office Name", address: "", phone: "", fax: "", email: "", mapUrl: "" },
        },
      },
      defaultProps: {
        heading: "Our Offices",
        backgroundColor: "#f4f6f8",
        offices: [
          { name: "Dubai", address: "P.O Box 23304, Jebel Ali Free Zone, Dubai, UAE", phone: "+971 4 886 4455", fax: "+971 4 886 4466", email: "info@dallastrading.net", mapUrl: "" },
        ],
      },
      render: OfficesSectionBlock as any,
    },

    PartnersSection: {
      label: "🤝 Our Partners (auto-loads from CMS)",
      fields: {
        heading1: { type: "text", label: 'Heading Word 1 (e.g. "Our")' },
        heading2: { type: "text", label: 'Heading Word 2 (e.g. "Partners")' },
        subtitle: { type: "text", label: "Subtitle" },
        backgroundColor: { type: "text", label: "Background Color (hex)" },
      },
      defaultProps: { heading1: "Our", heading2: "Partners", subtitle: "Authorized Distributors of Leading Global Brands", backgroundColor: "#ffffff" },
      render: PartnersSectionBlock as any,
    },

    RecentNewsSection: {
      label: "📰 Recent News (auto-loads from CMS)",
      fields: {
        heading1: { type: "text", label: 'Heading Word 1 (e.g. "Recent")' },
        heading2: { type: "text", label: 'Heading Word 2 (e.g. "News")' },
        subtitle: { type: "text", label: "Subtitle" },
        limit: { type: "number", label: "Number of articles to show" },
        backgroundColor: { type: "text", label: "Background Color (hex)" },
      },
      defaultProps: { heading1: "Recent", heading2: "News", subtitle: "Stay Updated with Our Latest Announcements", limit: 3, backgroundColor: "#f4f6f8" },
      render: RecentNewsSectionBlock as any,
    },

    ProductsPreview: {
      label: "🔌 Products Preview",
      fields: {
        heading1: { type: "text", label: 'Heading Word 1 (e.g. "Our")' },
        heading2: { type: "text", label: 'Heading Word 2 (e.g. "Products")' },
        subtitle: { type: "text", label: "Subtitle text" },
        buttonLabel: { type: "text", label: "Button Label" },
        backgroundColor: { type: "text", label: "Background Color (hex)" },
      },
      defaultProps: { heading1: "Our", heading2: "Products", subtitle: "Browse our complete range of electrical solutions", buttonLabel: "View All Products", backgroundColor: "#ffffff" },
      render: ProductsPreviewBlock as any,
    },

    CallToAction: {
      label: "📣 Call To Action Button",
      fields: {
        heading: { type: "text", label: "Heading" },
        subtext: { type: "text", label: "Subtext" },
        buttonLabel: { type: "text", label: "Button Label" },
        buttonLink: { type: "text", label: "Button Link (e.g. /contact-us)" },
        backgroundColor: { type: "text", label: "Background Color (hex)" },
        buttonColor: { type: "text", label: "Button Color (hex)" },
      },
      defaultProps: { heading: "Get In Touch", subtext: "Contact our team today", buttonLabel: "Contact Us", buttonLink: "/contact-us", backgroundColor: "#1a2a4a", buttonColor: "#c8a84b" },
      render: CtaBlock as any,
    },

    TeamSection: {
      label: "👥 Our Team (auto-loads from CMS)",
      fields: {
        heading1: { type: "text", label: 'Heading Word 1 (e.g. "Our")' },
        heading2: { type: "text", label: 'Heading Word 2 (e.g. "Team")' },
        subtitle: { type: "text", label: "Subtitle" },
        backgroundColor: { type: "text", label: "Background Color (hex)" },
      },
      defaultProps: { heading1: "Our", heading2: "Team", subtitle: "Meet the people behind Dallas Trading", backgroundColor: "#ffffff" },
      render: TeamSectionBlock as any,
    },

    ContactForm: {
      label: "✉️ Contact Form",
      fields: {
        heading: { type: "text", label: "Section Heading" },
        subtext: { type: "text", label: "Intro text above the form" },
        backgroundColor: { type: "text", label: "Background Color (hex)" },
      },
      defaultProps: { heading: "Send Us a Message", subtext: "For general enquiries please contact us using the form below.", backgroundColor: "#ffffff" },
      render: ContactFormBlock as any,
    },

    Spacer: {
      label: "⬜ Spacer / Divider",
      fields: {
        height: { type: "number", label: "Height in pixels" },
        backgroundColor: { type: "text", label: "Color (use 'transparent' for invisible)" },
      },
      defaultProps: { height: 40, backgroundColor: "transparent" },
      render: SpacerBlock as any,
    },
  },
};
