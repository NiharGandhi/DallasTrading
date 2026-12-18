/**
 * Payload CMS API client + response transformers.
 *
 * Drop-in replacement for the previous Strapi client.
 * All exported function signatures are identical — no changes needed
 * in the components or Redux slices that import from this file.
 *
 * Payload REST API differences from Strapi:
 *  - Response: { docs: [...] }  (not { data: [{ attributes: {...} }] })
 *  - Images:   doc.image.url    (not doc.attributes.image.data.attributes.url)
 *  - Blocks:   section.blockType (not section.__component)
 *  - Filter:   where[slug][equals]=x  (not filters[slug][$eq]=x)
 *  - Sort:     sort=order  (not sort=order:asc)
 */

import { pageLayout, sectionMarkdown } from "../modules/page-editor/pageLayouts";
import { marked } from "marked";
import { productsImages } from "../store/products/productsImages/productsImages";

import {
  IProductsCategoryData,
} from "../utils/models/productsCategory.model";
import { IProductsData } from "../utils/models/products.model";
import {
  IProductDetailData,
} from "../utils/models/product-detail.model";
import { INewsArticle } from "../utils/models/news.model";
import { IOurTeamDetails } from "../utils/models/our-team.model";

// Maps Payload product slugs → productsImages keys for products without
// an image uploaded to Payload Media.
const SLUG_TO_IMAGE_KEY: Record<string, string> = {
  armoured_cables:                 'Armoured_Cables',
  control_cables:                  'Control_Cables',
  multi_conductor:                 'Multi_Conductor',
  rubber_cable:                    'Rubber_Cable',
  resin_filled:                    'TSJ_SC',
  A1A2_Cable_Gland:                'A1A2_Cable_Gland',
  A1A2_Cable_Glands:               'A1A2_Cable_Glands',
  BW_Cable_Gland:                  'BW_Cable_Gland',
  BW_Cable_Glands:                 'BW_Cable_Glands',
  CW_Cable_Gland:                  'CW_Cable_Gland',
  E1W_Cable_Gland:                 'E1W_Cable_Gland',
  cable_ladder:                    'Cable_Ladder',
  cable_tray:                      'Cable_Tray',
  flexible_conduit:                'Flexible_Conduit_And_Accessories',
  rigid_conduit:                   'Rigid_Conduit_And_Accessories',
  pvc_conduits_product:            'PVC_Conduits',
  switchgear_accessories_product:  'Switchgear_Accessories',
  switchgear_assembly_product:     'Switchgear_Assembly',
  industrial_fans_product:         'Industrial_Fans',
  laser_marking_machine_product:   'Laser_Marking_Machine',
  wiring_devices_product:          'Wiring_Devices',
  gi_boxes_product:                'GI_Switch_And_Socket_Boxes',
  scotch_electrical_tapes:         'Scotch_33_Tape',
  scotch_mastics:                  'Scotch_T2228_Rubber_Mastic_Tape',
  pce_industrial_plugs:            'Industrial_Plug_And_Socket',
  high_voltage_connectors_product: 'DS4_High_Current_Connectors',
  cable_ties_product:              'Nylon_Cable_Tie',
};

function fallbackImage(slug: string): string {
  const key = SLUG_TO_IMAGE_KEY[slug];
  return key ? (productsImages[key] ?? '') : '';
}

export const STRAPI_URL =
  process.env.REACT_APP_STRAPI_URL || "http://localhost:3002";

// ── Base fetcher ──────────────────────────────────────────────────────────────

async function payloadGet(endpoint: string, qs: string = "", allPages = false): Promise<any[]> {
  const items: any[] = [];
  let page = 1;
  while (true) {
    const res = await fetch(`${STRAPI_URL}/api/${endpoint}?limit=200${qs}&page=${page}`, {cache: "no-store"});
    if (!res.ok) throw new Error(`Payload GET ${endpoint} failed: ${res.status}`);
    const json = await res.json();
    items.push(...(json.docs ?? []));
    if (!allPages || !json.hasNextPage || json.nextPage !== page + 1) break;
    page++;
  }
  return items;
}

// ── Image helper ──────────────────────────────────────────────────────────────

function imageUrl(imageField: any): string | null {
  if (!imageField?.url) return null;
  // Payload returns absolute URLs when serverURL is configured
  return imageField.url.startsWith("http")
    ? imageField.url
    : `${STRAPI_URL}${imageField.url}`;
}

// ── Product Categories ────────────────────────────────────────────────────────

export async function getProductCategories(): Promise<IProductsCategoryData[]> {
  const items = await payloadGet("product-categories", "&sort=order", true);
  return items.map((c: any) => ({
    id: c.slug,
    image: imageUrl(c.image) ?? "",
    title: c.title,
    info: c.info || "",
  }));
}

// Product lists do not need full block trees, diagrams or rich-text tables.
const listingFields = ['slug','name','category','image','company','summary']
  .map(field => '&select[' + field + ']=true').join('')

// ── Products ──────────────────────────────────────────────────────────────────

export async function getProductsByCategory(
  categorySlug: string
): Promise<{ data: IProductsData[]; productCategory: string }> {
  const items = await payloadGet(
    "products",
    `&sort=catalogueOrder&where[archived][equals]=false&where[category.slug][equals]=${encodeURIComponent(categorySlug)}&depth=1${listingFields}`
  );

  const categoryTitle =
    items.length > 0
      ? (items[0].category?.title ?? "")
      : (await getProductCategories()).find(category => category.id === categorySlug)?.title ?? categorySlug
          .split(/[-_]/)
          .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");

  const data: IProductsData[] = items.map((p: any) => ({
    id: p.slug,
    productCategoryId: categorySlug,
    productCategory: p.category?.title ?? categoryTitle,
    title: p.name,
    info: p.summary ?? "",
    image: imageUrl(p.image) ?? fallbackImage(p.slug),
    company: p.company?.name ?? "",
  }));

  return { data, productCategory: categoryTitle };
}

// ── All products (for search) ─────────────────────────────────────────────────

export async function getAllProducts(): Promise<IProductsData[]> {
  const items = await payloadGet("products", "&sort=catalogueOrder&where[archived][equals]=false&depth=1" + listingFields, true);
  return items.map((p: any) => ({
    id: p.slug,
    productCategoryId: p.category?.slug ?? "",
    productCategory: p.category?.title ?? "",
    title: p.name,
    info: p.summary ?? "",
    image: imageUrl(p.image) ?? fallbackImage(p.slug),
    company: p.company?.name ?? "",
  }));
}

// ── Product Detail helpers ────────────────────────────────────────────────────

/**
 * Converts Payload's specifications array [{extraSpec:[{text}], specification:[{text}]}]
 * back to the original format [{extraSpec:string[], specification:string[]}].
 */
function transformSpecifications(specs: any[]): any[] {
  return (specs ?? []).map((s: any) => ({
    extraSpecTitle: s.extraSpecTitle,
    extraSpec: (s.extraSpec ?? []).map((e: any) => e.text ?? e),
    specification: (s.specification ?? []).map((e: any) => e.text ?? e),
  }));
}

/**
 * Converts Payload's structured description fields (applicationDescription,
 * constructionDetails, technicalData) back to the original description array
 * format the accordion component expects:
 * [{"*Application":"...", "*Construction":{key:val,...}, "*TechnicalData":{key:val,...}}]
 */
function transformDescription(
  applicationDescription: string,
  constructionDetails: any[],
  technicalData: any[]
): any[] {
  if (!applicationDescription && !constructionDetails?.length && !technicalData?.length) return [];
  const desc: any = {};
  if (applicationDescription) desc['*Application'] = applicationDescription;
  if (constructionDetails?.length) {
    desc['*Construction'] = {};
    for (const row of constructionDetails) {
      if (row.key != null) desc['*Construction'][row.key] = row.value ?? '';
    }
  }
  if (technicalData?.length) {
    desc['*TechnicalData'] = {};
    for (const row of technicalData) {
      if (row.key != null) desc['*TechnicalData'][row.key] = row.value ?? '';
    }
  }
  return Object.keys(desc).length ? [desc] : [];
}

/**
 * The productDetailTableData field in Payload is stored as an array of
 * {label, value} rows where the first row (label='__headers__') contains a
 * JSON-encoded array of column keys and subsequent rows contain JSON-encoded
 * value arrays. This reconstructs the original row-object format the frontend
 * table component expects: [{size:"A220S", threadSizeC1:"20", ...}, ...]
 */
function transformTableData(rows: any[]): any[] {
  if (!rows?.length) return [];
  const headerRow = rows.find((r: any) => r.label === '__headers__');
  if (!headerRow) return rows.map(({ label, value }) => ({ label, value }));
  let headers: string[];
  try { headers = JSON.parse(headerRow.value); } catch { return []; }
  return rows
    .filter((r: any) => r.label !== '__headers__')
    .map((r: any) => {
      let vals: any[];
      try { vals = JSON.parse(r.value); } catch { return {}; }
      const obj: any = {};
      headers.forEach((h: string, i: number) => { obj[h] = vals[i] ?? ''; });
      return obj;
    });
}

// ── Product Detail ────────────────────────────────────────────────────────────

export async function getProductDetail(slug: string): Promise<IProductDetailData | null> {
  const items = await payloadGet(
    "products",
    `&where[archived][equals]=false&where[slug][equals]=${encodeURIComponent(slug)}&depth=1`
  );
  if (!items.length) return null;
  const p = items[0];

  const downloadFile: string = p.downloadFile?.url
    ? (p.downloadFile.url.startsWith("http")
        ? p.downloadFile.url
        : `${STRAPI_URL}${p.downloadFile.url}`)
    : "";

  const original = p.originalData ?? {};
  const description = transformDescription(p.applicationDescription, p.constructionDetails, p.technicalData);
  // Repeated headings belong to distinct sections and cannot be flattened.
  if (original.description?.length === 1) {
    const section = { ...original.description[0] };
    for (const key of ["*Application", "*Construction", "*TechnicalData"]) {
      if (!description[0]?.[key]) delete section[key];
    }
    description[0] = { ...section, ...description[0] };
  }
  // Payload rich text accompanies the imported diagrams and tables.
  const richText = (node: any): string => {
    if (node.type === "linebreak") return "<br>"
    if (typeof node.text === "string") {
      let html = node.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      if (node.format & 1) html = "<strong>" + html + "</strong>"
      if (node.format & 2) html = "<em>" + html + "</em>"
      return html
    }
    return (node.children ?? []).map(richText).join(node.type === "list" ? "<br>" : "")
  }
  const sections = (value: any, fallback: any) => {
    const content = value?.root?.children?.map(richText).filter(Boolean)
    const imported = Array.isArray(value) ? value : fallback ?? []
    return (content?.length ? [...imported, { content }] : imported).map((section: any) => ({
      ...section,
      downloadFile: section.downloadFile ? '/uploads/' + encodeURIComponent(section.downloadFile) : '',
    }));
  };

  return {
    page: p.useBuilder ? {
      name: p.name, summary: p.summary, content: p.content, category: p.category,
      company: p.company, image: p.image, downloadFile: p.downloadFile,
    } : undefined,
    id: original.id ?? p.slug,
    image: imageUrl(p.image) ?? fallbackImage(p.slug),
    productName: p.name,
    categoryName: p.category?.title?.replace("Kit/ Termination", "Kit / Termination") ?? "",
    Specification: transformSpecifications(p.specifications).map((spec, i) => ({
      ...spec, extraSpecTitle: spec.extraSpecTitle ?? original.specificationTitles?.[i] ?? "",
    })),
    detail: original.detail ?? [],
    company: original.listingBrand === p.company?.name && original.company?.length
      ? original.company : p.company?.name ? [p.company.name] : [],
    companyImg: [],
    description: original.description?.length > 1 ? original.description : description,
    detailDescription: sections(p.detailDescription, original.detailDescription),
    detailDescriptionAfterTable: sections(p.detailDescriptionAfterTable, original.detailDescriptionAfterTable),
    productDetailTableData: transformTableData(p.productDetailTableData ?? []),
    customerReviews: p.customerReviews ?? [],
    downloadFile,
    viewManufacturersCatalogue: original.viewManufacturersCatalogue ?? "",
    downloadFiles: original.downloadFiles ?? {},
  };
}

// ── News Articles ─────────────────────────────────────────────────────────────

export async function getNewsArticles(): Promise<INewsArticle[]> {
  const items = await payloadGet("news-articles", "&sort=-date&depth=1");
  return items.map((n: any) => ({
    id: n.slug ?? String(n.id),
    title: n.title,
    tagline: n.tagline ?? "",
    date: n.date ?? "",
    content: n.content ?? "",
    mainImageAlt: n.mainImage?.alt?.trim(),
    imageAlts: (n.images ?? []).filter((i: any) => imageUrl(i.image)).map((i: any) => i.image.alt?.trim() || ""),
    images: (n.images ?? []).map((i: any) =>
      imageUrl(i.image) ?? ""
    ).filter(Boolean),
    mainImage: imageUrl(n.mainImage) ?? "",
  }));
}

// ── Team Members ──────────────────────────────────────────────────────────────

export async function getTeamMembers(): Promise<IOurTeamDetails[]> {
  const items = await payloadGet("team-members", "&sort=order&depth=1");
  return items.map((t: any, i: number) => ({
    id: t.id ?? i,
    image: imageUrl(t.photo) ?? "",
    altTextForImg: t.name,
    name: t.name,
    position: t.position ?? "",
    bio: t.bio ?? "",
  }));
}

// ── Partners ──────────────────────────────────────────────────────────────────

export interface IPartner {
  id: number;
  name: string;
  logoUrl: string;
}

export async function getPartners(): Promise<IPartner[]> {
  const items = await payloadGet("partners", "&sort=order&depth=1");
  return items.map((p: any) => ({
    id: p.id,
    name: p.name,
    logoUrl: imageUrl(p.logo) ?? "",
  }));
}

// ── Site Settings ─────────────────────────────────────────────────────────────

export interface ISiteSettings {
  chatbotConfig?: unknown;
  whatsapp?: string;
  companyName: string;
  tagline: string;
  callLabel?: string;
  brochureLabel?: string;
  headerOffice?: string;
  footerOffice?: string;
  contactsHeading?: string;
  socialsHeading?: string;
  mapHeading?: string;
  copyrightText?: string;
  headerLogo?: string;
  brochure?: string;
  phoneNumbers: { id?: string; address?: string | null; officeEmail?: string | null; mapUrl?: string | null; enquiryTeam?: string; officeName: string; phoneNumber: string; fax?: string | null }[];
  dubaiPhone: string;
  dubaiFax: string;
  email: string;
  navigationLinks: { label: string; path: string }[];
  socialLinks: { linkedin?: string; instagram?: string; facebook?: string; youtube?: string };
}

export async function getSiteSettings(): Promise<ISiteSettings | null> {
  const res = await fetch(`${STRAPI_URL}/api/globals/site-settings?depth=1`);
  if (!res.ok) return null;
  const a = await res.json();
  if (!a) return null;
  const phoneNumbers: ISiteSettings["phoneNumbers"] = Array.isArray(a.phoneNumbers) ? a.phoneNumbers : [];
  const dubai = phoneNumbers.find(row => /\bdubai\b/i.test(row.officeName));
  return {
    chatbotConfig: a.chatbotConfig,
    whatsapp: a.whatsappEnabled !== false && a.whatsappNumber ? "https://wa.me/" + String(a.whatsappNumber).replace(/\D/g,"") + "?text=" + encodeURIComponent(a.whatsappMessage || "") : undefined,
    callLabel: a.callLabel,
    brochureLabel: a.brochureLabel,
    headerOffice: a.headerOffice,
    footerOffice: a.footerOffice,
    contactsHeading: a.contactsHeading,
    socialsHeading: a.socialsHeading,
    mapHeading: a.mapHeading,
    copyrightText: a.copyrightText,
    headerLogo: imageUrl(a.headerLogo) || undefined,
    brochure: imageUrl(a.brochure) || undefined,
    companyName: a.companyName ?? "",
    tagline: a.tagline ?? "",
    phoneNumbers,
    dubaiPhone: dubai?.phoneNumber || phoneNumbers[0]?.phoneNumber || a.dubaiPhone || "+971 4 363 5500",
    dubaiFax: dubai?.fax || "",
    email: a.email ?? "",
    navigationLinks: a.navigationLinks ?? [],
    socialLinks: a.socialLinks ?? {},
  };
}

// ── Page Documents ────────────────────────────────────────────────────────────

export interface IPageSection {
  __component: string;
  id: number;
  heading?: string;
  content?: string;
  // image block
  url?: string;
  caption?: string;
  // card grid block
  cards?: { id: number; title?: string; text?: string; icon?: string }[];
  // stats block
  stats?: { id: number; number: string; label: string }[];
}

export interface IPageData {
  slug: string;
  title: string;
  seoTitle?: string;
  seoDescription?: string;
  sections: IPageSection[];
  puckLayout?: any; // Visual editor layout (Puck JSON)
}

// Map Payload blockType (camelCase) → component key used by block renderers
const BLOCK_TYPE_MAP: Record<string, string> = {
  richTextBlock: "sections.rich-text-block",
  imageBlock: "sections.image-block",
  cardGridBlock: "sections.card-grid-block",
  statsBlock: "sections.stats-block",
};

export async function getPage(slug: string, preview = false): Promise<IPageData | null> {
  const draftParam = preview ? "&draft=true" : "";
  const url = `${STRAPI_URL}/api/pages?where[slug][equals]=${slug}&depth=1${draftParam}`;
  let early: Response | null = null;
  if (slug === "home" && !preview && typeof window !== "undefined") {
    const browser = window as Window & {
      homeRequestStarted?: boolean;
      homeRequest?: { url: string; response: Promise<Response | null> };
    };
    browser.homeRequestStarted = true;
    const pending = browser.homeRequest;
    delete browser.homeRequest;
    if (pending?.url === url) early = await pending.response;
  }
  const res = early ?? await fetch(url);
  if (!res.ok) return null;
  const json = await res.json();
  const docs = json.docs ?? [];
  if (!docs.length) return null;
  const a = docs[0];
  return {
    slug: a.slug,
    title: a.title ?? "",
    seoTitle: a.seoTitle ?? "",
    seoDescription: a.seoDescription ?? "",
    puckLayout: pageLayout(a) ?? null,
    sections: (a.sections ?? []).map((s: any) => ({
      ...s,
      __component: BLOCK_TYPE_MAP[s.blockType] ?? s.blockType,
      content: marked.parse(sectionMarkdown(s)) as string,
      url: imageUrl(s.image) ?? s.url ?? undefined,
    })),
  };
}
