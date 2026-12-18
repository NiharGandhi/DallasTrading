import React from "react";

type ArticleNode = {
  type?: string; children?: ArticleNode[]; text?: string; tag?: string;
  format?: number; fields?: { url?: string; newTab?: boolean };
};

function renderNode(node: ArticleNode, key: number): React.ReactNode {
  if (!node) return null;
  const children = Array.isArray(node.children) ? node.children.map(renderNode) : null;
  switch (node.type) {
    case "text": {
      let value: React.ReactNode = node.text;
      const flags = Number(node.format);
      if (flags & 1) value = <strong>{value}</strong>;
      if (flags & 2) value = <em>{value}</em>;
      if (flags & 4) value = <s>{value}</s>;
      if (flags & 8) value = <u>{value}</u>;
      if (flags & 16) value = <code>{value}</code>;
      if (flags & 32) value = <sub>{value}</sub>;
      if (flags & 64) value = <sup>{value}</sup>;
      return <React.Fragment key={key}>{value}</React.Fragment>;
    }
    case "paragraph": return <p key={key}>{children?.length ? children : <br />}</p>;
    case "linebreak": return <br key={key} />;
    case "heading": return React.createElement(/^h[2-6]$/.test(node.tag || "") ? node.tag! : "h2", {key}, children);
    case "quote": return <blockquote key={key}>{children}</blockquote>;
    case "list": return node.tag === "ol" ? <ol key={key}>{children}</ol> : <ul key={key}>{children}</ul>;
    case "listitem": return <li key={key}>{children}</li>;
    case "horizontalrule": return <hr key={key} />;
    case "autolink":
    case "link": {
      const url = node.fields?.url?.trim();
      if (url && /^(https?:\/\/|mailto:|tel:|\/(?![/\\])|#)/i.test(url))
        return <a key={key} href={url} target={node.fields?.newTab ? "_blank" : undefined} rel="noopener noreferrer">{children}</a>;
      break;
    }
  }
  return <React.Fragment key={key}>{children}</React.Fragment>;
}

export default function ArticleBody({ content }: {content: string | {root?: ArticleNode}}) {
  if (typeof content === "string") return <>{content.replace(/\r\n?/g, "\n").split("\n\n").map((p,i) =>
    <p key={i} style={{whiteSpace:"pre-line"}}>{p}</p>)}</>;
  return <>{content?.root && renderNode(content.root, 0)}</>;
}
