import { safeHtml } from "../../../utils/safeHtml";
import React from "react";
import { useNavigate } from "react-router-dom";

// ─── Heading Block ────────────────────────────────────────────────────────────

export interface HeadingBlockProps {
  text: string;
  level: "h1" | "h2" | "h3" | "h4";
  align: "left" | "center" | "right";
  color: "dark" | "red" | "white" | "custom";
  customColor: string;
  size: string;
  fontWeight: "400" | "600" | "700" | "800";
  paddingTop: string;
  paddingBottom: string;
}

export const HeadingBlock: React.FC<HeadingBlockProps> = ({
  text,
  level = "h2",
  align = "center",
  color = "dark",
  customColor = "#1a2a4a",
  size = "2.5",
  fontWeight = "700",
  paddingTop = "2",
  paddingBottom = "1",
}) => {
  const colorMap: Record<string, string> = {
    dark: "#003c75",
    red: "#ee3342",
    white: "#ffffff",
    custom: customColor,
  };
  const Tag = level as keyof JSX.IntrinsicElements;
  return (
    <div style={{ textAlign: align, paddingTop: `${paddingTop}rem`, paddingBottom: `${paddingBottom}rem`, width: "100%" }}>
      <Tag style={{
        fontSize: `${size}rem`,
        fontWeight,
        color: colorMap[color] ?? customColor,
        margin: 0,
        lineHeight: 1.2,
      }}>
        {text}
      </Tag>
    </div>
  );
};

// ─── Paragraph Block ──────────────────────────────────────────────────────────

export interface ParagraphBlockProps {
  text: string;
  align: "left" | "center" | "right" | "justify";
  color: "dark" | "muted" | "white" | "red" | "custom";
  customColor: string;
  size: "small" | "normal" | "large";
  maxWidth: string;
  paddingTop: string;
  paddingBottom: string;
  paddingLeft: string;
  paddingRight: string;
}

export const ParagraphBlock: React.FC<ParagraphBlockProps> = ({
  text,
  align = "left",
  color = "dark",
  customColor = "#333",
  size = "normal",
  maxWidth = "800",
  paddingTop = "0",
  paddingBottom = "1",
  paddingLeft = "6",
  paddingRight = "6",
}) => {
  const colorMap: Record<string, string> = {
    dark: "#1a2a4a",
    muted: "#666",
    white: "#fff",
    red: "#ee3342",
    custom: customColor,
  };
  const sizeMap: Record<string, string> = { small: "0.875rem", normal: "1.1rem", large: "1.3rem" };
  return (
    <div style={{ padding: `${paddingTop}rem ${paddingRight}vw ${paddingBottom}rem ${paddingLeft}vw`, width: "100%" }}>
      <div style={{
        textAlign: align,
        color: colorMap[color] ?? customColor,
        fontSize: sizeMap[size],
        lineHeight: 1.75,
        maxWidth: maxWidth ? `${maxWidth}px` : undefined,
        margin: align === "center" ? "0 auto" : "0",
      }} dangerouslySetInnerHTML={{ __html: safeHtml(text) }} />
    </div>
  );
};

// ─── Button Block ─────────────────────────────────────────────────────────────

export interface ButtonBlockProps {
  label: string;
  link: string;
  variant: "primary" | "secondary" | "outline-red" | "outline-blue";
  size: "small" | "medium" | "large";
  align: "left" | "center" | "right";
  openInNewTab: boolean;
  paddingTop: string;
  paddingBottom: string;
}

export const ButtonBlock: React.FC<ButtonBlockProps> = ({
  label = "Click Here",
  link = "#",
  variant = "primary",
  size = "medium",
  align = "center",
  openInNewTab = false,
  paddingTop = "1",
  paddingBottom = "1",
}) => {
  const navigate = useNavigate();

  const styles: Record<string, React.CSSProperties> = {
    primary: {
      background: "linear-gradient(135deg, #ee3342 0%, #c8232f 100%)",
      color: "#fff",
      border: "none",
    },
    secondary: {
      background: "linear-gradient(135deg, #003c75 0%, #002a54 100%)",
      color: "#fff",
      border: "none",
    },
    "outline-red": {
      background: "transparent",
      color: "#ee3342",
      border: "2px solid #ee3342",
    },
    "outline-blue": {
      background: "transparent",
      color: "#003c75",
      border: "2px solid #003c75",
    },
  };

  const paddingMap: Record<string, string> = {
    small: "8px 24px",
    medium: "12px 36px",
    large: "16px 48px",
  };

  const fontSizeMap: Record<string, string> = {
    small: "0.875rem",
    medium: "1rem",
    large: "1.125rem",
  };

  const handleClick = () => {
    if (!link || link === "#") return;
    if (openInNewTab || link.startsWith("http")) {
      window.open(link, "_blank", "noreferrer");
    } else {
      navigate(link);
    }
  };

  return (
    <div style={{ textAlign: align, paddingTop: `${paddingTop}rem`, paddingBottom: `${paddingBottom}rem` }}>
      <button
        onClick={handleClick}
        style={{
          ...styles[variant],
          padding: paddingMap[size],
          fontSize: fontSizeMap[size],
          fontWeight: 600,
          borderRadius: 8,
          cursor: "pointer",
          letterSpacing: "0.03em",
          transition: "opacity 0.2s, transform 0.15s",
          textDecoration: "none",
          display: "inline-block",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "translateY(-1px)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
      >
        {label}
      </button>
    </div>
  );
};

// ─── Divider Block ────────────────────────────────────────────────────────────

export interface DividerBlockProps {
  style: "line" | "dots" | "gradient" | "none";
  color: "red" | "blue" | "light" | "custom";
  customColor: string;
  paddingTop: string;
  paddingBottom: string;
  width: string;
}

export const DividerBlock: React.FC<DividerBlockProps> = ({
  style: divStyle = "gradient",
  color = "red",
  customColor = "#ee3342",
  paddingTop = "1",
  paddingBottom = "1",
  width = "120",
}) => {
  const colorMap: Record<string, string> = {
    red: "#ee3342",
    blue: "#003c75",
    light: "#e0e0e0",
    custom: customColor,
  };
  const c = colorMap[color] ?? customColor;

  const renderDivider = () => {
    if (divStyle === "none") return null;
    if (divStyle === "dots") {
      return (
        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: i === 1 ? 24 : 8, height: 8, borderRadius: 99, background: i === 1 ? c : `${c}55` }} />
          ))}
        </div>
      );
    }
    if (divStyle === "gradient") {
      return (
        <div style={{
          height: 3,
          width: `${width}px`,
          borderRadius: 2,
          background: `linear-gradient(90deg, transparent, ${c}, transparent)`,
          margin: "0 auto",
        }} />
      );
    }
    // line
    return (
      <div style={{
        height: 2,
        width: `${width}px`,
        background: c,
        margin: "0 auto",
        borderRadius: 1,
      }} />
    );
  };

  return (
    <div style={{ paddingTop: `${paddingTop}rem`, paddingBottom: `${paddingBottom}rem`, width: "100%" }}>
      {renderDivider()}
    </div>
  );
};

// ─── Section / Color Band Block ───────────────────────────────────────────────

export interface SectionBlockProps {
  backgroundColor: string;
  paddingTop: string;
  paddingBottom: string;
  paddingLeft: string;
  paddingRight: string;
  heading: string;
  body: string;
  textAlign: "left" | "center" | "right";
  textColor: "dark" | "white" | "muted";
}

export const SectionBlock: React.FC<SectionBlockProps> = ({
  backgroundColor = "#f8f9fa",
  paddingTop = "4",
  paddingBottom = "4",
  paddingLeft = "6",
  paddingRight = "6",
  heading = "",
  body = "",
  textAlign = "left",
  textColor = "dark",
}) => {
  const textColorMap: Record<string, string> = {
    dark: "#1a2a4a",
    white: "#ffffff",
    muted: "#666",
  };
  const tc = textColorMap[textColor];

  return (
    <div style={{
      backgroundColor,
      padding: `${paddingTop}rem ${paddingRight}vw ${paddingBottom}rem ${paddingLeft}vw`,
      width: "100%",
    }}>
      {heading && (
        <h2 style={{ color: tc, fontWeight: 700, fontSize: "2rem", marginBottom: "1rem", textAlign, margin: `0 0 1rem` }}>{heading}</h2>
      )}
      {body && (
        <div style={{ color: tc, fontSize: "1.1rem", lineHeight: 1.75, textAlign, margin: 0 }} dangerouslySetInnerHTML={{ __html: safeHtml(body) }} />
      )}
    </div>
  );
};
