import DOMPurify from "dompurify";

export function safeHtml(value: unknown): string {
  if (typeof value !== "string") return "";
  return DOMPurify.sanitize(value, {
    ALLOWED_TAGS: [
      "p","br","div","span","strong","b","em","i","u","s","strike","sub","sup","font",
      "h1","h2","h3","h4","h5","h6","a","ul","ol","li","blockquote","pre","code","hr",
      "table","caption","thead","tbody","tfoot","tr","th","td","figure","figcaption","img",
    ],
    ALLOWED_ATTR: ["href","title","alt","src","width","height","colspan","rowspan","scope","color","align","start"],
    ALLOW_DATA_ATTR: false,
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
  });
}
