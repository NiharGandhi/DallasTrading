import { safeHtml } from "../../utils/safeHtml";
import { OriginalPage } from './blocks/OriginalPage'
import about from '../about-page/about-page.module.scss'
import React, { useState } from "react";
import { websiteSections } from "./blocks/WebsiteSections";
import type { Config } from "@measured/puck";
import { connect } from "react-redux";
import { IStore } from "../../utils/models/store.model";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import LocalPhoneIcon from "@mui/icons-material/LocalPhone";
import FaxIcon from "@mui/icons-material/Fax";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import { Select, MenuItem, TextField } from "@mui/material";
import { ColorField, ImageField, RichTextField } from "./custom-fields";

// ─── Home page blocks — exact replicas with editable props ───────────────────

import HeroCarouselBlock from "./blocks/HeroCarouselBlock";
import { ProductCardsField } from "./blocks/ProductCardsField";
import ProductsPreviewBlock from "./blocks/ProductsPreviewBlock";
import TributeSectionBlock from "./blocks/TributeSectionBlock";
import StatsSectionBlock from "./blocks/StatsSectionBlock";
import {
  HeadingBlock,
  ParagraphBlock,
  ButtonBlock,
  DividerBlock,
  SectionBlock,
} from "./blocks/SimpleBlocks";
import {
  ContactPageBlock,
  TeamPageBlock,
  AboutPageBlock,
  CertificatesPageBlock,
  ProjectsPageBlock,
  CareersPageBlock,
  NewsPageBlock,
} from "./blocks/PageBlocks";

// ─── Other pages — reuse original components ─────────────────────────────────

import OurPartners from "../home-page/our-partners/our-partners";
import RecentNews from "../home-page/recent-news/recent-news";
import SideImageCard from "../../components/common/cards/sideImageCard/sideImageCard";
import ShadowHeading from "../../components/common/headings/shadowHeading/shadowHeading";
import CustomLoader from "../../components/common/loader/loader";
import { getOurTeamDetailsData, getOurTeamDetailsLoader } from "../../store/our-team/ourTeamActions";
import { fetchAsyncOurTeamDetailsData } from "../../store/our-team/ourTeamSlice";

import ourTeamStyles from "../our-team-page/our-team.module.scss";
import contactStyles from "../contact-us/contact-us.module.scss";

// ─── Block: Partners — uses the real partners section (Redux-connected) ───────

const PartnersSectionBlock: React.FC<{ heading1: string; heading2: string; subtitle: string; backgroundColor: string }> = props => (
  <OurPartners {...props} />
);

// ─── Block: Recent News — uses the real news section (Redux-connected) ────────

const RecentNewsSectionBlock: React.FC<{ heading1: string; heading2: string; subtitle: string; limit: number; backgroundColor: string }> = props => (
  <RecentNews {...props} />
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
      {body && <div style={{ fontSize: 16, lineHeight: 1.8, color: textColor }} dangerouslySetInnerHTML={{ __html: safeHtml(body) }} />}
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
    render: ({ children, title, aboutDesign, originalDesign }: any) => originalDesign ?
      <OriginalPage design={originalDesign} title={title}>{children}</OriginalPage> : aboutDesign ?
      <div data-page-title={title} className={about.aboutPageContainer}>
        <div className={about.backgroundAccent}/>
        <div className={about.contentWrapper}><div className={about.aboutBlocks}>{children}</div></div>
      </div> : <div data-page-title={title} style={{ width: "100%", overflowX: "hidden" }}>{children}</div>,
  },

  categories: {
    "Page Sections": {
      components: ["HeroCarousel", "StatsSection", "TributeSection", "ProductsPreview", "TextSection", "ImageBanner", "CallToAction", "Spacer"],
      title: "Page Sections",
    },
    "Data Sections": {
      components: ["PartnersSection", "RecentNewsSection", "TeamSection", "OfficesSection", "ContactForm"],
      title: "Data Sections",
    },
    "Website": {
      components: Object.keys(websiteSections),
      title: "Website sections",
    },
    "Content": {
      components: ["Heading", "Paragraph", "Button", "Divider", "Section"],
      title: "Content Blocks",
    },
  },

  components: {
    ...websiteSections,
    HeroCarousel: {
      label: "Hero Carousel",
      fields: {
        slides: {
          type: "array",
          label: "Slides",
          arrayFields: {
            rank: { type: "text", label: "Big Number / Badge (e.g. '23', '1st', leave blank for none)" },
            company: { type: "text", label: "Main Heading Text" },
            info: { type: "text", label: "Subtitle / Info Line" },
            extraText: { type: "text", label: "Extra Text (smaller, with accent bar)" },
            imageUrl: { type: "custom", label: "Image", render: ({ value, onChange }: any) => <ImageField value={value} onChange={onChange} /> },
          },
          defaultItemProps: { rank: "", company: "Electrical Products & Industrial Solutions", info: "for Commercial Projects", extraText: "30+ Years of Excellence", imageUrl: "" },
        },
      },
      defaultProps: {
        slides: [
          { rank: "", company: "Electrical Products & Industrial Solutions", info: "for Commercial Projects — Powering UAE's Infrastructure Since 1995", extraText: "30+ Years of Excellence in Electrical Industrial Solutions", imageUrl: "" },
          { rank: "23", company: "High Caliber Professionals", info: "delivering techno-commercial excellence across the region.", extraText: "Trusted by 1,000+ Customers Across 10+ Countries", imageUrl: "" },
          { rank: "1st", company: "ISO 9001:2008 Certified", info: "Electrical Trading Company in U.A.E", extraText: "Quality Assured Products from 150+ Global Suppliers", imageUrl: "" },
        ],
      },
      render: (props: any) => <HeroCarouselBlock slides={props.slides} />,
    },

    StatsSection: {
      label: "Statistics Section",
      fields: {
        heading: { type: "text", label: "Section Heading" },
        stats: {
          type: "array",
          label: "Stats (shows 2 per row — add 4 for the standard layout)",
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
        stats: [
          { count: 1000, suffix: "+", label: "Customers Served" },
          { count: 10, suffix: "+", label: "Countries in Operation" },
          { count: 200, suffix: "+", label: "Products Catalogue" },
          { count: 150, suffix: "+", label: "Suppliers Across Globe" },
        ],
      },
      render: (props: any) => <StatsSectionBlock heading={props.heading} stats={props.stats} />,
    },

    TributeSection: {
      label: "Tribute / Profile",
      fields: {
        heading: { type: "text", label: "Heading" },
        photoUrl: { type: "custom", label: "Photo", render: ({ value, onChange }: any) => <ImageField value={value} onChange={onChange} /> },
        photoAlt: { type: "text", label: "Photo Description (accessibility)" },
        paragraphs: {
          type: "array",
          label: "Paragraphs",
          arrayFields: { text: { type: "textarea", label: "Paragraph Text" } },
          defaultItemProps: { text: "Add your paragraph text here." },
        },
      },
      defaultProps: {
        heading: "A TRIBUTE OF RESPECT",
        photoUrl: "",
        photoAlt: "Dr. Robert Ehrlich",
        paragraphs: [
          { text: "We deeply mourn the passing of Dr. Robert Ehrlich." },
          { text: "Our heartfelt condolences to his family and everyone at PCE. May they find strength and courage during this difficult time." },
          { text: "We honour his significant contributions to PCE and the electrical industry, recognising the lasting legacy of his work and leadership." },
        ],
      },
      render: (props: any) => <TributeSectionBlock heading={props.heading} photoUrl={props.photoUrl} photoAlt={props.photoAlt} paragraphs={props.paragraphs} />,
    },

    TextSection: {
      label: "Text Section",
      fields: {
        heading: { type: "text", label: "Heading (optional)" },
        body: { type: "custom", label: "Body Text", render: ({ value, onChange }: any) => <RichTextField value={value} onChange={onChange} /> },
        backgroundColor: { type: "custom", label: "Background Color", render: ({ value, onChange }: any) => <ColorField value={value} onChange={onChange} /> },
        textColor: { type: "custom", label: "Text Color", render: ({ value, onChange }: any) => <ColorField value={value} onChange={onChange} /> },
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
      label: "Image Banner",
      fields: {
        imageUrl: { type: "custom", label: "Image", render: ({ value, onChange }: any) => <ImageField value={value} onChange={onChange} /> },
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
      label: "Office Locations",
      fields: {
        heading: { type: "text", label: "Section Heading" },
        backgroundColor: { type: "custom", label: "Background Color", render: ({ value, onChange }: any) => <ColorField value={value} onChange={onChange} /> },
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
      label: "Partners",
      fields: {
        heading1: { type: "text", label: 'Heading Word 1 (e.g. "Our")' },
        heading2: { type: "text", label: 'Heading Word 2 (e.g. "Partners")' },
        subtitle: { type: "text", label: "Subtitle" },
        backgroundColor: { type: "custom", label: "Background Color", render: ({ value, onChange }: any) => <ColorField value={value} onChange={onChange} /> },
      },
      defaultProps: { heading1: "Our", heading2: "Partners", subtitle: "Authorized Distributors of Leading Global Brands", backgroundColor: "#ffffff" },
      render: ({aboutStyle,...props}:any) => aboutStyle ?
        <div className={about.partnersSection}><OurPartners {...props} isSidePaddingNeeded={false}/></div> :
        <PartnersSectionBlock {...props}/>,
    },

    RecentNewsSection: {
      label: "Recent News",
      fields: {
        heading1: { type: "text", label: 'Heading Word 1 (e.g. "Recent")' },
        heading2: { type: "text", label: 'Heading Word 2 (e.g. "News")' },
        subtitle: { type: "text", label: "Subtitle" },
        limit: { type: "number", label: "Number of articles to show" },
        backgroundColor: { type: "custom", label: "Background Color", render: ({ value, onChange }: any) => <ColorField value={value} onChange={onChange} /> },
      },
      defaultProps: { heading1: "Recent", heading2: "News", subtitle: "Stay Updated with Our Latest Announcements", limit: 3, backgroundColor: "#f4f6f8" },
      render: RecentNewsSectionBlock as any,
    },

    ProductsPreview: {
      label: "Products Preview",
      fields: {
        buttonLabel: { type: "text", label: "Button Label" },
        products: {
          type: "custom",
          render: ({ value, onChange }: any) => <ProductCardsField value={value} onChange={onChange} />,
        },
      },
      defaultProps: {
        buttonLabel: "View All Products",
        products: [
          { imageUrl: "", altText: "Industrial Plugs & Sockets", info: "Industrial Plugs & Sockets provide a connection to the electrical mains rated at higher voltages and currents than household Plugs & Sockets.", linkId: "industrial_plugs_and_sockets" },
          { imageUrl: "", altText: "Cable Termination Kit", info: "3M™ Wire Pulling Lubricants are designed for specific applications such as cable pulling, moisture and corrosion protection.", linkId: "cable_jointing_kit" },
          { imageUrl: "", altText: "Flexible Conduit Accessories", info: "Rigid metal conduit is a thick-walled threaded tubing, usually made of coated steel, stainless steel or aluminum.", linkId: "flexiblerigid_conduit_and_accessories" },
          { imageUrl: "", altText: "Resin Jointing Kits", info: "Resin-filled joints Type TSJ-SC for armoured and unarmoured power and control cables up to 1kV.", linkId: "Resin_Jointing_Kits" },
        ],
      },
      render: (props: any) => <ProductsPreviewBlock buttonLabel={props.buttonLabel} products={props.products} />,
    },

    CallToAction: {
      label: "Call To Action",
      fields: {
        heading: { type: "text", label: "Heading" },
        subtext: { type: "text", label: "Subtext" },
        buttonLabel: { type: "text", label: "Button Label" },
        buttonLink: { type: "text", label: "Button Link (e.g. /contact-us)" },
        backgroundColor: { type: "custom", label: "Background Color", render: ({ value, onChange }: any) => <ColorField value={value} onChange={onChange} /> },
        buttonColor: { type: "custom", label: "Button Color", render: ({ value, onChange }: any) => <ColorField value={value} onChange={onChange} /> },
      },
      defaultProps: { heading: "Get In Touch", subtext: "Contact our team today", buttonLabel: "Contact Us", buttonLink: "/contact-us", backgroundColor: "#1a2a4a", buttonColor: "#c8a84b" },
      render: CtaBlock as any,
    },

    TeamSection: {
      label: "Team Section",
      fields: {
        heading1: { type: "text", label: 'Heading Word 1 (e.g. "Our")' },
        heading2: { type: "text", label: 'Heading Word 2 (e.g. "Team")' },
        subtitle: { type: "text", label: "Subtitle" },
        backgroundColor: { type: "custom", label: "Background Color", render: ({ value, onChange }: any) => <ColorField value={value} onChange={onChange} /> },
      },
      defaultProps: { heading1: "Our", heading2: "Team", subtitle: "Meet the people behind Dallas Trading", backgroundColor: "#f4f6f8" },
      render: TeamSectionBlock as any,
    },

    ContactForm: {
      label: "Contact Form",
      fields: {
        heading: { type: "text", label: "Section Heading" },
        subtext: { type: "text", label: "Intro text above the form" },
        backgroundColor: { type: "custom", label: "Background Color", render: ({ value, onChange }: any) => <ColorField value={value} onChange={onChange} /> },
      },
      defaultProps: { heading: "Send Us a Message", subtext: "For general enquiries please contact us using the form below.", backgroundColor: "#ffffff" },
      render: ContactFormBlock as any,
    },

    Spacer: {
      label: "Spacer",
      fields: {
        height: { type: "number", label: "Height in pixels" },
        backgroundColor: { type: "text", label: "Color (use 'transparent' for invisible)" },
      },
      defaultProps: { height: 40, backgroundColor: "transparent" },
      render: SpacerBlock as any,
    },

    // ── Simple content blocks ──────────────────────────────────────────────────

    Heading: {
      label: "Heading",
      fields: {
        text: { type: "text", label: "Text" },
        level: {
          type: "select",
          label: "Level",
          options: [
            { label: "H1 — Page Title", value: "h1" },
            { label: "H2 — Section Title", value: "h2" },
            { label: "H3 — Sub-section", value: "h3" },
            { label: "H4 — Small Heading", value: "h4" },
          ],
        },
        align: {
          type: "radio",
          label: "Alignment",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
        },
        color: {
          type: "select",
          label: "Color",
          options: [
            { label: "Dark Blue", value: "dark" },
            { label: "Red (Brand)", value: "red" },
            { label: "White", value: "white" },
            { label: "Custom", value: "custom" },
          ],
        },
        customColor: { type: "custom", label: "Custom Color", render: ({ value, onChange }: any) => <ColorField value={value} onChange={onChange} /> },
        size: { type: "text", label: "Font Size (rem, e.g. 2.5)" },
        fontWeight: {
          type: "select",
          label: "Weight",
          options: [
            { label: "Normal (400)", value: "400" },
            { label: "Semi-bold (600)", value: "600" },
            { label: "Bold (700)", value: "700" },
            { label: "Extra Bold (800)", value: "800" },
          ],
        },
        paddingTop: { type: "text", label: "Padding Top (rem)" },
        paddingBottom: { type: "text", label: "Padding Bottom (rem)" },
      },
      defaultProps: {
        text: "Your Heading Here",
        level: "h2",
        align: "center",
        color: "dark",
        customColor: "#1a2a4a",
        size: "2.5",
        fontWeight: "700",
        paddingTop: "2",
        paddingBottom: "1",
      },
      render: (props: any) => <HeadingBlock {...props} />,
    },

    Paragraph: {
      label: "Paragraph",
      fields: {
        text: { type: "custom", label: "Text", render: ({ value, onChange }: any) => <RichTextField value={value} onChange={onChange} /> },
        align: {
          type: "radio",
          label: "Alignment",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
            { label: "Justify", value: "justify" },
          ],
        },
        color: {
          type: "select",
          label: "Color",
          options: [
            { label: "Dark", value: "dark" },
            { label: "Muted (grey)", value: "muted" },
            { label: "White", value: "white" },
            { label: "Red (Brand)", value: "red" },
            { label: "Custom", value: "custom" },
          ],
        },
        customColor: { type: "custom", label: "Custom Color", render: ({ value, onChange }: any) => <ColorField value={value} onChange={onChange} /> },
        size: {
          type: "select",
          label: "Font Size",
          options: [
            { label: "Small", value: "small" },
            { label: "Normal", value: "normal" },
            { label: "Large", value: "large" },
          ],
        },
        maxWidth: { type: "text", label: "Max Width (px, leave blank for full)" },
        paddingTop: { type: "text", label: "Padding Top (rem)" },
        paddingBottom: { type: "text", label: "Padding Bottom (rem)" },
        paddingLeft: { type: "text", label: "Padding Left (vw)" },
        paddingRight: { type: "text", label: "Padding Right (vw)" },
      },
      defaultProps: {
        text: "Add your paragraph text here. Keep it clear and concise.",
        align: "left",
        color: "muted",
        customColor: "#333",
        size: "normal",
        maxWidth: "800",
        paddingTop: "0",
        paddingBottom: "1",
        paddingLeft: "6",
        paddingRight: "6",
      },
      render: (props: any) => <ParagraphBlock {...props} />,
    },

    Button: {
      label: "Button",
      fields: {
        label: { type: "text", label: "Button Label" },
        link: { type: "text", label: "Link (URL or /path)" },
        variant: {
          type: "select",
          label: "Style",
          options: [
            { label: "Primary (Red Fill)", value: "primary" },
            { label: "Secondary (Blue Fill)", value: "secondary" },
            { label: "Outline Red", value: "outline-red" },
            { label: "Outline Blue", value: "outline-blue" },
          ],
        },
        size: {
          type: "select",
          label: "Size",
          options: [
            { label: "Small", value: "small" },
            { label: "Medium", value: "medium" },
            { label: "Large", value: "large" },
          ],
        },
        align: {
          type: "radio",
          label: "Alignment",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
        },
        openInNewTab: {
          type: "radio",
          label: "Open In",
          options: [
            { label: "Same Tab", value: false },
            { label: "New Tab", value: true },
          ],
        },
        paddingTop: { type: "text", label: "Padding Top (rem)" },
        paddingBottom: { type: "text", label: "Padding Bottom (rem)" },
      },
      defaultProps: {
        label: "Learn More",
        link: "/home",
        variant: "primary",
        size: "medium",
        align: "center",
        openInNewTab: false,
        paddingTop: "1",
        paddingBottom: "1",
      },
      render: (props: any) => <ButtonBlock {...props} />,
    },

    Divider: {
      label: "Divider",
      fields: {
        style: {
          type: "select",
          label: "Style",
          options: [
            { label: "Gradient Line", value: "gradient" },
            { label: "Solid Line", value: "line" },
            { label: "Dots", value: "dots" },
            { label: "None (space only)", value: "none" },
          ],
        },
        color: {
          type: "select",
          label: "Color",
          options: [
            { label: "Red (Brand)", value: "red" },
            { label: "Blue (Brand)", value: "blue" },
            { label: "Light Grey", value: "light" },
            { label: "Custom", value: "custom" },
          ],
        },
        customColor: { type: "custom", label: "Custom Color", render: ({ value, onChange }: any) => <ColorField value={value} onChange={onChange} /> },
        width: { type: "text", label: "Width (px)" },
        paddingTop: { type: "text", label: "Padding Top (rem)" },
        paddingBottom: { type: "text", label: "Padding Bottom (rem)" },
      },
      defaultProps: {
        style: "gradient",
        color: "red",
        customColor: "#ee3342",
        width: "120",
        paddingTop: "1",
        paddingBottom: "1",
      },
      render: (props: any) => <DividerBlock {...props} />,
    },

    Section: {
      label: "Section",
      fields: {
        backgroundColor: { type: "custom", label: "Background Color", render: ({ value, onChange }: any) => <ColorField value={value} onChange={onChange} /> },
        heading: { type: "text", label: "Heading (optional)" },
        body: { type: "custom", label: "Body Text", render: ({ value, onChange }: any) => <RichTextField value={value} onChange={onChange} /> },
        textAlign: {
          type: "radio",
          label: "Text Alignment",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
        },
        textColor: {
          type: "select",
          label: "Text Color",
          options: [
            { label: "Dark", value: "dark" },
            { label: "White", value: "white" },
            { label: "Muted", value: "muted" },
          ],
        },
        paddingTop: { type: "text", label: "Padding Top (rem)" },
        paddingBottom: { type: "text", label: "Padding Bottom (rem)" },
        paddingLeft: { type: "text", label: "Padding Left (vw)" },
        paddingRight: { type: "text", label: "Padding Right (vw)" },
      },
      defaultProps: {
        backgroundColor: "#f8f9fa",
        heading: "",
        body: "",
        textAlign: "left",
        textColor: "dark",
        paddingTop: "4",
        paddingBottom: "4",
        paddingLeft: "6",
        paddingRight: "6",
      },
      render: (props: any) => <SectionBlock {...props} />,
    },

    // ── Full page blocks — render original components exactly as on live site ──

    ContactPage: {
      label: "Contact Us Page",
      fields: {},
      defaultProps: {},
      render: () => <ContactPageBlock />,
    },

    TeamPage: {
      label: "Management / Team Page",
      fields: {},
      defaultProps: {},
      render: () => <TeamPageBlock />,
    },

    AboutPage: {
      label: "About Us Page",
      fields: {},
      defaultProps: {},
      render: () => <AboutPageBlock />,
    },

    CertificatesPage: {
      label: "Certificates Page",
      fields: {},
      defaultProps: {},
      render: () => <CertificatesPageBlock />,
    },

    ProjectsPage: {
      label: "Our Projects Page",
      fields: {},
      defaultProps: {},
      render: () => <ProjectsPageBlock />,
    },

    CareersPage: {
      label: "Career Opportunities Page",
      fields: {},
      defaultProps: {},
      render: () => <CareersPageBlock />,
    },

    NewsPage: {
      label: "News Page",
      fields: {},
      defaultProps: {},
      render: () => <NewsPageBlock />,
    },
  },
};
