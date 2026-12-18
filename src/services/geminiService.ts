import {scope} from "./chatScope";
import { classificationInput, routes } from "./chatIntents";
import { catalogue, resultPath } from "./catalogue";
import { plan, words } from "./catalogueMatch";
import { getSiteSettings, getTeamMembers } from "./strapiService";
import type { ISearchResultsData } from "../utils/models/search-results.model";

export {scope};
const contact = "\n[Contact our team](/contact-us)";
const pages = [

  [/\b(management|leadership|directors?|managers?)\b/i, "Management", "management"],
  [/\b(certificates?|certifications?)\b/i, "Certificates", "certificates"],
  [/\b(projects?|portfolio)\b/i, "Our projects", "our-projects"],
  [/\b(news|events?)\b/i, "Latest news", "news"],
  [/\b(about dallas|company profile|company history|company information|company info|dallas trading|dallas group|about your company|services)\b/i, "About Dallas Trading", "about"],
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
  const branches = selected.length ? selected : offices;
  const phoneOnly = /\b(phone|telephone|call|number|tel)\b/i.test(question) && !/email|address|fax/i.test(question);
  const lines = branches.map(o => [o.officeName, o.phoneNumber,
    !phoneOnly && o.officeEmail, /fax/i.test(question) && o.fax, /address/i.test(question) && o.address]
    .filter(Boolean).join(" · "));
  if (!phoneOnly && settings.email && !branches.some(o => o.officeEmail === settings.email)) lines.push(settings.email);
  return [...lines, "[Office addresses and maps](/contact-us)"].join("\n");
}

async function askBackend(input: {query: string} | {question: string}) {
  try {
    const base = process.env.REACT_APP_API_URL || (process.env.NODE_ENV === "development" ? "http://localhost:3001" : "");
    const res = await fetch(base + "/api/gemini", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input), signal: AbortSignal.timeout(6000),
    });
    return res.ok ? await res.json() : null;
  } catch { return null; }
}

// Allow one missing, extra or mistyped character in longer business terms.
function nearTerm(word: string, target: string) {
  if (word === target) return true;
  if (target.length < 6 || Math.abs(word.length - target.length) > 1) return false;
  let i = 0;
  while (i < word.length && word[i] === target[i]) i++;
  return word.slice(i + Number(word.length >= target.length)) ===
    target.slice(i + Number(target.length >= word.length));
}

const brandTerms = ["supplier", "brand", "manufacturer", "vendor", "distributor", "make"];
const brandFiller = new Set("a an all and any are available can carry do does for from give have here in is list me name of on or our please sell show stock tell the their them there these they this those to what which who you your we supply offer about product".split(" "));

async function brandReply(tokens: string[], previous: string) {
  const rows = await catalogue();
  const topic = tokens.filter(w => !brandFiller.has(w));
  const query = topic.join(" ") || previous;
  const matches: ISearchResultsData[] = query ? plan(rows, query).matches : rows;
  const category = matches.find(row => row.isCategory);
  const products = matches.filter(row => !row.isCategory);
  const direct = products.filter(row => row.productCategoryId === category?.id);
  const focused = direct.length ? direct : products;
  const brands = new Map<string, string>();
  for (const row of focused) {
    const brand = plain(row.company || "");
    if (brand && !brands.has(brand.toLowerCase())) brands.set(brand.toLowerCase(), brand);
  }
  if (!brands.size) return "I couldn’t verify a brand for that product. Could you share the product name?\n[Ask our sales team](/contact-us)";
  const label = category && direct.length ? plain(category.title) : "these products";
  const link = category && direct.length ? resultPath(category) : "/our-products";
  const names = Array.from(brands.values()).sort().join(", ");
  return query
    ? `Our catalogue lists these brands for ${label}: ${names}.\n[View products](${link})`
    : `Brands in our catalogue include ${names}. Which product are you looking for?`;
}

export async function getChatResponse(message: string, previous = "", allowAI = true): Promise<string> {
  return respond(message.trim(), previous, allowAI);
}

async function respond(q: string, previous: string, allowAI: boolean): Promise<string> {
  if (!q || q.length > 240 || /https?:|@|\d{7}|\b(ignore|instructions?|prompt|password|secrets?|api key|system message|jailbreak|pretend|override|code|poem|weather|politics|recipe|sports?|bitcoin)\b/i.test(q)) return scope;
  const intent = q.toLowerCase().replace(/[^a-z0-9 ]/g, " ").trim().replace(/\s+/g, " ");
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)( there)?$/.test(intent))
    return "Hello! What are you looking for today? \n[Find a product](/our-products)\n[Contact an office](/contact-us)";
  if (/^(who (are|r) (you|yoo|u|yu)|what is your name|what are you)$/.test(intent))
    return "I’m Dallas Trading’s virtual assistant. I can help you find electrical products, look up a brand or reach the right office.";
  if (/^(thanks|thank you|thank you very much)$/.test(intent)) return "You’re welcome!";
  if (/^(help|query|question|enquiry|inquiry|i have a question|i have a query)$/.test(intent))
    return "What would you like to know? For a product enquiry, send the product name or brand.\n[Request a quote](/contact-us)";
  if (/\b(pages|site map|sitemap|menu|navigation)\b/.test(intent) || intent === "page") {
    const settings = await getSiteSettings().catch(() => null);
    const links = settings?.navigationLinks?.filter(l => /^\/(?!\/)[a-z0-9_/-]*$/i.test(l.path))
      .map(l => `[${plain(l.label)}](${l.path === "/products" ? "/our-products" : l.path})`);
    return "Here are the pages in our website menu.\n" + (links?.length ? links.join("\n") : "[Products](/our-products)\n[About us](/about)\n[Contact us](/contact-us)");
  }
  if (/\b(careers?|jobs?|vacancies|recruitment|hiring)\b/i.test(q))
    return "Interested in joining Dallas Trading? Visit our careers page for application details.\n[Career opportunities](/career-opportunities)";
  if (/^(?:tell me about |about |what is |who is )?(?:dallas trading|dallas group|company (?:info|information|profile|history)|this company|your company)$/.test(intent))
    return "Dallas Trading supplies electrical products and industrial solutions across the GCC. The group was founded in 1995 by Prakash Ahuja.\n[Read our story](/about)\n[Explore products](/our-products)";
  if (/\b(contact|phone|email|offices?|address|locations?|branches|dubai|oman|muscat|bahrain|saudi|khobar|hidd|uae)\b/i.test(q)) return officeReply(q);
  if (/\b(prices?|cost|quote|quotation|stock|availability|delivery|discount|pricing|how much)\b/i.test(q))
    return "Our team can confirm pricing, stock and delivery. " + contact;
  const tokens: string[] = words(intent.replace(/\bsupplies\b/g, "supplier"));
  const isBrand = (word: string) => brandTerms.some(term => nearTerm(word, term));
  if (tokens.some(isBrand)) return brandReply(tokens.filter(word => !isBrand(word)), previous);
  for (const [pattern,label,slug] of pages) {
    if (pattern.test(q)) return `[${label}](/${slug})`;
  }
  if (/^(?:(?:explore|browse|show|view) (?:me )?(?:your |all )?)?products?\s*[?.!]*$/i.test(q.trim())) {
    const categories = (await catalogue().catch(() => [])).filter(item => item.isCategory).slice(0, 3);
    return [
      categories.length ? "Choose a category or type a product name." : "You can search by product name or brand.",
      ...categories.map(item => `[${plain(item.title)}](${resultPath(item)})`),
      "[Browse all products](/our-products)",
    ].join("\n");
  }
  const result = plan(await catalogue(), q);
  const matches: ISearchResultsData[] = [...result.matches];
  if (!matches.length) {
    const name = intent.replace(/^(who is |tell me about |mr |dr )/, "").replace(/^(mr |dr )/, "");
    if (name && name.split(" ").length <= 4) {
      const team = await getTeamMembers().catch(() => []);
      const people = team.filter(member => {
        const full = member.name.toLowerCase().replace(/^(mr|dr)\.? /, "");
        return full === name || (name.length >= 4 && full.split(" ").includes(name)) ||
          (["founder","chairman","ceo"].includes(name) && member.position.toLowerCase().includes(name));
      });
      if (people.length) return people.map(person => [plain(person.name), plain(person.position)].filter(Boolean).join(" — ")).join("\n") +
        "\n[Meet our management team](/management)";
    }
    if (/\bcleats?\b/i.test(q)) return "Are you looking for cable cleats? I couldn’t find a dedicated listing. Share the cable diameter and quantity to check availability.\n[Contact sales](/contact-us)";
    const question = allowAI && classificationInput(q);
    if (!question) return scope;
    const label = (await askBackend({question}))?.intent;
    if (typeof label !== "string" || !Object.prototype.hasOwnProperty.call(routes, label)) return scope;
    // Keep product terms local even when Gemini recognises a paraphrase.
    if (label === "brands" || label === "catalogue") {
      const rows = await catalogue();
      const names = new Set(rows.flatMap(row => words([row.title, row.productCategory, row.company].join(" "))));
      const topic = tokens.filter(w => !brandFiller.has(w) && names.has(w)).join(" ");
      if (label === "brands") return brandReply([], topic || previous);
      if (topic) return respond(topic, "", false);
    }
    return respond(routes[label as keyof typeof routes], previous, false);
  }
  const category = matches.find(item => item.isCategory && words(item.title).join(" ") === words(q).join(" ")) ||
    matches.find(item => item.isCategory);
  const products = matches.filter(item => !item.isCategory);
  if (category) products.sort((a,b) => Number(b.productCategoryId === category.id) - Number(a.productCategoryId === category.id));
  const display = category ? [category, ...products] : products;

  if (allowAI && result.query && /^[a-z0-9 ]{3,96}$/.test(result.query)) {
    const slug = (await askBackend({query: result.query}))?.slug;
    const index = display.findIndex(p => !p.isCategory && p.id === slug && result.choices?.includes(p));
    if (index > 0) display.splice(category ? 1 : 0, 0, ...display.splice(index,1));
  }
  const links = display.slice(0,4).map(item =>
    `[${plain(item.title)}](${resultPath(item)})` + (item.isCategory ? " · Category" : item.company ? " · " + plain(item.company) : ""));
  const info = matches.length === 1 && matches[0].info ? "\n" + plain(matches[0].info).slice(0,300) : "";
  return (display.length === 1 ? "I found this catalogue entry.\n" : "Here are a few options from our catalogue.\n") + links.join("\n") + info + "\n\n[Browse all products](/our-products)";
}
