import React, { useEffect, useState } from "react";
import type { Config } from "@measured/puck";
import { connect } from "react-redux";
import { IStore } from "../../utils/models/store.model";
import { Link } from "react-router-dom";

// ─── Original styled components (reused for pixel-perfect styling) ────────────

import AchievementCarousal from "../home-page/achievements-carousal/achievements-carousal";
import OurProducts from "../home-page/our-products/our-products";
import Tribute from "../home-page/tribute/tribute";
import AboutUs from "../home-page/about-us/about-us";
import OurPartners from "../home-page/our-partners/our-partners";
import RecentNews from "../home-page/recent-news/recent-news";
import SideImageCard from "../../components/common/cards/sideImageCard/sideImageCard";
import ShadowHeading from "../../components/common/headings/shadowHeading/shadowHeading";
import CustomLoader from "../../components/common/loader/loader";
import { getOurTeamDetailsData, getOurTeamDetailsLoader } from "../../store/our-team/ourTeamActions";
import { fetchAsyncOurTeamDetailsData } from "../../store/our-team/ourTeamSlice";

import ourTeamStyles from "../our-team-page/our-team.module.scss";
import contactStyles from "../contact-us/contact-us.module.scss";

// ─── Block: Hero Carousel — uses the real carousel component ─────────────────

const HeroCarouselBlock: React.FC<{ slides: any[]; height: string; overlayOpacity: number }> = () => (
  <AchievementCarousal />
);

// ─── Block: Products Preview — uses the real products grid ───────────────────

const ProductsPreviewBlock: React.FC<{ heading1: string; heading2: string; subtitle: string; buttonLabel: string; backgroundColor: string }> = () => (
  <OurProducts />
);

// ─── Block: Tribute Section — uses the real tribute component ────────────────

type TributeParagraph = { text: string };
const TributeSectionBlock: React.FC<{ heading: string; photoUrl: string; photoAlt: string; paragraphs: TributeParagraph[]; backgroundColor: string; textColor: string }> = () => (
  <Tribute />
);

// ─── Block: Stats / About Us — uses the real about-us section ────────────────

type StatItem = { count: number; suffix: string; label: string };
const StatsSectionBlock: React.FC<{ heading: string; stats: StatItem[]; backgroundColor: string; textColor: string }> = () => (
  <AboutUs />
);

// ─── Block: Partners — uses the real partners section (Redux-connected) ───────

const PartnersSectionBlock: React.FC<{ heading1: string; heading2: string; subtitle: string; backgroundColor: string }> = () => (
  <OurPartners />
);

// ─── Block: Recent News — uses the real news section (Redux-connected) ────────

const RecentNewsSectionBlock: React.FC<{ heading1: string; heading2: string; subtitle: string; limit: number; backgroundColor: string }> = () => (
  <RecentNews />
);

// ─── Block: Team — slim connected wrapper (without BreadCrumb / page chrome) ─

interface TeamGridProps {
  heading1: string;
  heading2: string;
  subtitle: string;
  backgroundColor: string;
  ourTeamDetailsData: any[];
  loader: boolean;
  fetchAsyncOurTeamDetailsData: () => void;
}

class TeamGridConnected extends React.Component<TeamGridProps> {
  componentDidMount() {
    this.props.fetchAsyncOurTeamDetailsData();
  }

  render() {
    const { heading1, heading2, subtitle, backgroundColor, ourTeamDetailsData, loader } = this.props;
    return (
      <div className={ourTeamStyles.ourTeamPageContainer} style={{ backgroundColor }}>
        <div className={ourTeamStyles.contentWrapper}>
          <div className={ourTeamStyles.headerSection}>
            <div className={ourTeamStyles.headerContent}>
              <ShadowHeading headingText1={heading1} headingText2={heading2} backShadowHeading={false} />
              {subtitle && <p className={ourTeamStyles.description}>{subtitle}</p>}
            </div>
          </div>
          {loader ? (
            <div className={ourTeamStyles.loaderContainer}>
              <CustomLoader />
            </div>
          ) : (
            <div className={ourTeamStyles.teamSection}>
              <div className={ourTeamStyles.teamGrid}>
                {ourTeamDetailsData.map((person, index) => (
                  <div key={person.id} className={ourTeamStyles.cardWrapper} style={{ animationDelay: `${index * 0.1}s` }}>
                    <SideImageCard
                      image={person.image}
                      altTextImg={person.altTextForImg}
                      details={{ name: person.name, position: person.position, bio: person.bio }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
}

const TeamSectionBlock = connect(
  (state: IStore) => ({
    ourTeamDetailsData: getOurTeamDetailsData(state),
    loader: getOurTeamDetailsLoader(state),
  }),
  { fetchAsyncOurTeamDetailsData }
)(TeamGridConnected);

// ─── Block: Text Section — generic styled text ───────────────────────────────

const section = (bg = "#fff", py = "60px", px = "5%"): React.CSSProperties => ({
  backgroundColor: bg,
  padding: `${py} ${px}`,
  width: "100%",
  boxSizing: "border-box",
});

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

// ─── Block: Offices Section — uses Contact Us styling ────────────────────────

type Office = { name: string; address: string; phone: string; fax: string; email: string; mapUrl: string };

import LocationOnIcon from "@mui/icons-material/LocationOn";
import LocalPhoneIcon from "@mui/icons-material/LocalPhone";
import FaxIcon from "@mui/icons-material/Fax";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import { Select, MenuItem } from "@mui/material";

const OfficesSectionBlock: React.FC<{
  heading: string;
  offices: Office[];
  backgroundColor: string;
}> = ({ heading = "Our Offices", offices = [], backgroundColor = "#f4f6f8" }) => {
  const [selected, setSelected] = useState(0);
  const office = offices[selected];

  return (
    <div style={{ backgroundColor, padding: "60px 5%", width: "100%", boxSizing: "border-box" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <ShadowHeading headingText1={heading.split(" ")[0]} headingText2={heading.split(" ").slice(1).join(" ") || ""} />
        {offices.length > 1 && (
          <Select
            value={selected}
            onChange={(e) => setSelected(Number(e.target.value))}
            style={{ marginTop: 24, marginBottom: 32, minWidth: 300 }}
            fullWidth
          >
            {offices.map((o, i) => (
              <MenuItem key={i} value={i}>{o.name}</MenuItem>
            ))}
          </Select>
        )}
        {office && (
          <div className={contactStyles.contactDetailsCont}>
            <div className={contactStyles.contactInfo}>
              <div className={contactStyles.table}>
                {office.address && (
                  <div className={contactStyles.trow}>
                    <LocationOnIcon className={contactStyles.tdIcon} />
                    <p className={contactStyles.tdText}>{office.address}</p>
                  </div>
                )}
                {office.phone && (
                  <div className={contactStyles.trow}>
                    <LocalPhoneIcon className={contactStyles.tdIcon} />
                    <p className={contactStyles.tdText}>{office.phone}</p>
                  </div>
                )}
                {office.fax && (
                  <div className={contactStyles.trow}>
                    <FaxIcon className={contactStyles.tdIcon} />
                    <p className={contactStyles.tdText}>{office.fax}</p>
                  </div>
                )}
                {office.email && (
                  <div className={contactStyles.trow}>
                    <MailOutlineIcon className={contactStyles.tdIcon} />
                    <p className={contactStyles.tdText}>{office.email}</p>
                  </div>
                )}
              </div>
              {office.mapUrl && (
                <iframe
                  title={office.name}
                  src={office.mapUrl}
                  className={contactStyles.gMap}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Block: Contact Form — uses Contact Us styling ───────────────────────────

import { TextField } from "@mui/material";

const ContactFormBlock: React.FC<{
  heading: string;
  subtext: string;
  backgroundColor: string;
}> = ({ heading = "Send Us a Message", subtext = "For general enquiries please contact us using the form below.", backgroundColor = "#ffffff" }) => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", companyLocation: "", message: "", answer: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [msg, setMsg] = useState("");

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.message) { setStatus("error"); setMsg("Please fill in all required fields (Name, Email, Message)"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setStatus("error"); setMsg("Please enter a valid email address."); return; }
    if (form.answer !== "9") { setStatus("error"); setMsg("Incorrect answer to the equation. Please try again."); return; }
    setStatus("sending");
    try {
      const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiUrl}/api/send-contact-form`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, phone: form.phone, companyName: form.company, companyLocation: form.companyLocation, message: form.message, country: "Dubai" }),
      });
      if (res.ok) { setStatus("success"); setMsg("Thank you! We'll get back to you within 24 hours."); setForm({ name: "", email: "", phone: "", company: "", companyLocation: "", message: "", answer: "" }); }
      else { setStatus("error"); setMsg("Failed to send. Please email us directly at info@dallastrading.net"); }
    } catch { setStatus("error"); setMsg("Failed to send. Please email us directly at info@dallastrading.net"); }
  };

  return (
    <div style={{ backgroundColor, padding: "60px 5%", width: "100%", boxSizing: "border-box" }}>
      <div className={contactStyles.sendAMessage}>
        <h2 className={contactStyles.heading}>{heading}</h2>
        <div className={contactStyles.reviewForm}>
          <h4 className={contactStyles.text1}>{subtext}</h4>
          {msg && (
            <div style={{ padding: "12px", marginBottom: "16px", borderRadius: "4px", backgroundColor: status === "success" ? "#d4edda" : "#f8d7da", color: status === "success" ? "#155724" : "#721c24", border: `1px solid ${status === "success" ? "#c3e6cb" : "#f5c6cb"}` }}>
              {msg}
            </div>
          )}
          <TextField className={contactStyles.textField} type="text" fullWidth label="Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <TextField className={contactStyles.textField} type="email" fullWidth label="Email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          <TextField className={contactStyles.textField} type="tel" fullWidth label="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          <TextField className={contactStyles.textField} type="text" fullWidth label="Company Name" value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} />
          <TextField className={contactStyles.textField} type="text" fullWidth label="Company Location" value={form.companyLocation} onChange={(e) => setForm((f) => ({ ...f, companyLocation: e.target.value }))} />
          <TextField className={contactStyles.textField} label="Message" type="text" fullWidth multiline rows={4} value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} />
          <h4 className={contactStyles.text1} style={{ marginTop: "0.5em" }}>Just to prove you are a human, please solve the equation: 23 - 14 = ?</h4>
          <TextField className={contactStyles.textField} type="number" fullWidth label="Your answer" value={form.answer} onChange={(e) => setForm((f) => ({ ...f, answer: e.target.value }))} />
          <button className={contactStyles.submitBtn} onClick={handleSubmit} disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
};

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

// ─── Block: Spacer ────────────────────────────────────────────────────────────

const SpacerBlock: React.FC<{ height: number; backgroundColor: string }> = ({ height = 40, backgroundColor = "transparent" }) => (
  <div style={{ height, backgroundColor, width: "100%" }} />
);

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
          label: "Slides (Note: carousel uses built-in slides with bundled images)",
          arrayFields: {
            image: { type: "text", label: "Image URL" },
            title: { type: "text", label: "Main Headline" },
            subtitle: { type: "text", label: "Subtitle" },
            extraText: { type: "text", label: "Extra Text" },
          },
          defaultItemProps: { image: "", title: "Your Headline Here", subtitle: "Your subtitle", extraText: "" },
        },
        height: { type: "text", label: "Height (e.g. 500px)" },
        overlayOpacity: { type: "number", label: "Overlay Opacity %" },
      },
      defaultProps: { slides: [], height: "500px", overlayOpacity: 50 },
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
            count: { type: "number", label: "Number" },
            suffix: { type: "text", label: "Suffix (e.g. +)" },
            label: { type: "text", label: "Label" },
          },
          defaultItemProps: { count: 100, suffix: "+", label: "New Stat" },
        },
      },
      defaultProps: { heading: "About Us", backgroundColor: "#1a2a4a", textColor: "#ffffff", stats: [] },
      render: StatsSectionBlock as any,
    },

    TributeSection: {
      label: "🕊 Person Tribute / Profile",
      fields: {
        heading: { type: "text", label: "Heading" },
        photoUrl: { type: "text", label: "Photo URL" },
        photoAlt: { type: "text", label: "Photo Description" },
        backgroundColor: { type: "text", label: "Background Color (hex)" },
        textColor: { type: "text", label: "Text Color (hex)" },
        paragraphs: {
          type: "array",
          label: "Paragraphs",
          arrayFields: { text: { type: "textarea", label: "Paragraph Text" } },
          defaultItemProps: { text: "Add your paragraph text here." },
        },
      },
      defaultProps: { heading: "A Tribute of Respect", photoUrl: "", photoAlt: "", backgroundColor: "#f4f1ec", textColor: "#333333", paragraphs: [] },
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
        imageUrl: { type: "text", label: "Image URL" },
        overlayHeading: { type: "text", label: "Heading over image (optional)" },
        overlaySubtext: { type: "text", label: "Subtext over image (optional)" },
        overlayColor: { type: "text", label: "Overlay Color (e.g. rgba(0,0,0,0.5))" },
        height: { type: "text", label: "Height (e.g. 400px)" },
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
            name: { type: "text", label: "Office Name" },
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
          { name: "Dubai", address: "P.O Box 23304, Jebel Ali Free Zone, Dubai, UAE", phone: "+971 4 886 4455", fax: "", email: "info@dallastrading.net", mapUrl: "" },
        ],
      },
      render: OfficesSectionBlock as any,
    },

    PartnersSection: {
      label: "🤝 Our Partners",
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
      label: "📰 Recent News",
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
        subtitle: { type: "text", label: "Subtitle" },
        buttonLabel: { type: "text", label: "Button Label" },
        backgroundColor: { type: "text", label: "Background Color (hex)" },
      },
      defaultProps: { heading1: "Our", heading2: "Products", subtitle: "Browse our complete range", buttonLabel: "View All Products", backgroundColor: "#ffffff" },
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
      label: "👥 Our Team",
      fields: {
        heading1: { type: "text", label: 'Heading Word 1 (e.g. "Our")' },
        heading2: { type: "text", label: 'Heading Word 2 (e.g. "Team")' },
        subtitle: { type: "text", label: "Subtitle" },
        backgroundColor: { type: "text", label: "Background Color (hex)" },
      },
      defaultProps: { heading1: "Our", heading2: "Team", subtitle: "Meet the people behind Dallas Trading", backgroundColor: "#f4f6f8" },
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
