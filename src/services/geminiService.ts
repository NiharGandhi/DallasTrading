import { catalogue, resultPath } from "./catalogue";
import { plan } from "./catalogueMatch";
import { getSiteSettings } from "./strapiService";
import type { ISearchResultsData } from "../utils/models/search-results.model";

export const scope = "I can help with Dallas Trading products, brands, offices and company information. Try “armoured cables” or “Dubai office”.";
const contact = "For assistance, please [contact our team](/contact-us).";
const pages = [
  [/\b(careers?|jobs?|vacancies|recruitment|hiring)\b/i, "Career opportunities", "career-opportunities"],
  [/\b(management|leadership|directors?|managers?)\b/i, "Management", "management"],
  [/\b(certificates?|certifications?)\b/i, "Certificates", "certificates"],
  [/\b(projects?|portfolio)\b/i, "Our projects", "our-projects"],
  [/\b(news|events?)\b/i, "Latest news", "news"],
  [/\b(about dallas|company profile|company history|who are you|about your company|services)\b/i, "About Dallas Trading", "about"],
  [/\b(brochure|catalogue|catalog|categories)\b/i, "Browse our catalogue", "our-products"],
] as const;

function plain(value: string) {
  return value.replace(/[[\]*]/g, "").replace(/\s+/g, " ").trim();
}

export async function officeReply(question = "") {
  const settings = await getSiteSettings().catch(() => null);
  if (!settings) return contact;
  const offices = settings.phoneNumbers || [];
  const selected = offices.filter(o => o.officeName.split(/\s+-\s+/).some(part =>
    part && question.toLowerCase().includes(part.toLowerCase())));
  const lines = (selected.length ? selected : offices).map(o =>
    [o.officeName, o.phoneNumber, o.officeEmail].filter(Boolean).join(" · "));
  return [...lines, settings.email, "[Office addresses and maps](/contact-us)"].filter(Boolean).join("\n");
}

async function preferred(query: string) {
  try {
    const base = process.env.REACT_APP_API_URL || (process.env.NODE_ENV === "development" ? "http://localhost:3001" : "");
    const res = await fetch(base + "/api/gemini", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({query}), signal: AbortSignal.timeout(6000),
    });
    return res.ok ? (await res.json()).slug : null;
  } catch { return null; }
}

export async function getChatResponse(message: string): Promise<string> {
  const q = message.trim();
  if (!q || q.length > 240 || /https?:|@|\d{7}|\b(ignore|instructions?|prompt|password|secrets?|api key|system message|jailbreak|pretend|override|code|poem|weather|politics|recipe|sports?|bitcoin)\b/i.test(q)) return scope;
  if (/^(hi|hello|hey|help|thanks?|thank you)[!.? ]*$/i.test(q)) return scope;
  if (/\b(contact|phone|email|offices?|address|locations?|branches|dubai|oman|muscat|bahrain|saudi|khobar|hidd|uae)\b/i.test(q)) return officeReply(q);
  if (/\b(prices?|cost|quote|quotation|stock|availability|delivery|discount|pricing|how much)\b/i.test(q))
    return "Our team can confirm pricing, stock and delivery. " + contact;
  for (const [pattern,label,slug] of pages) {
    if (pattern.test(q)) return `[${label}](/${slug})`;
  }
  if (/^(?:show (?:me )?(?:your |all )?)?products?[?.!]*$/i.test(q)) return "[Browse all products](/our-products)";
  const result = plan(await catalogue(), q);
  const matches: ISearchResultsData[] = [...result.matches];
  if (!matches.length) return scope;
  if (result.query && /^[a-z0-9 ]{3,96}$/.test(result.query)) {
    const slug = await preferred(result.query);
    const index = matches.findIndex(p => !p.isCategory && p.id === slug && result.choices?.includes(p));
    if (index > 0) matches.unshift(...matches.splice(index,1));
  }
  const links = matches.slice(0,4).map(item =>
    `[${plain(item.title)}](${resultPath(item)})` + (item.isCategory ? " · Category" : item.company ? " · " + plain(item.company) : ""));
  const info = matches.length === 1 && matches[0].info ? "\n" + plain(matches[0].info).slice(0,300) : "";
  return "Dallas Trading catalogue matches\n" + links.join("\n") + info + "\n\n[Browse all products](/our-products)";
}
