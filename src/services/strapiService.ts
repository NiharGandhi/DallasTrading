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

import { marked } from "marked";

import {
  IProductsCategoryData,
} from "../utils/models/productsCategory.model";
import { IProductsData } from "../utils/models/products.model";
import {
  IProductDetailData,
} from "../utils/models/product-detail.model";
import { INewsArticle } from "../utils/models/news.model";
import { IOurTeamDetails } from "../utils/models/our-team.model";

export const STRAPI_URL =
  process.env.REACT_APP_STRAPI_URL || "http://localhost:3002";

// ── Base fetcher ──────────────────────────────────────────────────────────────

async function payloadGet(endpoint: string, qs: string = ""): Promise<any[]> {
  const url = `${STRAPI_URL}/api/${endpoint}?limit=200${qs}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Payload GET ${endpoint} failed: ${res.status}`);
  const json = await res.json();
  return json.docs ?? [];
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
  const items = await payloadGet("product-categories", "&sort=order");
  return items.map((c: any) => ({
    id: c.slug,
    image: imageUrl(c.image) ?? c.slug,
    title: c.title,
    info: c.info || "",
  }));
}

// ── Products ──────────────────────────────────────────────────────────────────

export async function getProductsByCategory(
  categorySlug: string
): Promise<{ data: IProductsData[]; productCategory: string }> {
  const items = await payloadGet(
    "products",
    `&sort=createdAt&where[category.slug][equals]=${categorySlug}&depth=1`
  );

  const categoryTitle =
    items.length > 0
      ? (items[0].category?.title ?? "")
      : categorySlug
          .split("-")
          .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");

  const data: IProductsData[] = items.map((p: any) => ({
    id: p.slug,
    productCategoryId: categorySlug,
    productCategory: p.category?.title ?? categoryTitle,
    title: p.name,
    info: "",
    image: imageUrl(p.image) ?? p.slug,
    company: p.company?.name ?? "",
  }));

  return { data, productCategory: categoryTitle };
}

// ── All products (for search) ─────────────────────────────────────────────────

export async function getAllProducts(): Promise<IProductsData[]> {
  const items = await payloadGet("products", "&sort=createdAt&depth=1");
  return items.map((p: any) => ({
    id: p.slug,
    productCategoryId: p.category?.slug ?? "",
    productCategory: p.category?.title ?? "",
    title: p.name,
    info: "",
    image: imageUrl(p.image) ?? p.slug,
    company: p.company?.name ?? "",
  }));
}

// ── Product Detail ────────────────────────────────────────────────────────────

export async function getProductDetail(slug: string): Promise<IProductDetailData | null> {
  const items = await payloadGet(
    "products",
    `&where[slug][equals]=${slug}&depth=1`
  );
  if (!items.length) return null;
  const p = items[0];

  const downloadFile: string = p.downloadFile?.url
    ? (p.downloadFile.url.startsWith("http")
        ? p.downloadFile.url
        : `${STRAPI_URL}${p.downloadFile.url}`)
    : "";

  return {
    id: p.slug,
    image: imageUrl(p.image) ?? p.slug,
    productName: p.name,
    categoryName: p.category?.title ?? "",
    Specification: p.specifications ?? [],
    detail: [],
    company: p.company?.name ? [p.company.name] : [],
    companyImg: [],
    description: p.description ?? [],
    detailDescription: p.detailDescription ?? [],
    detailDescriptionAfterTable: p.detailDescriptionAfterTable ?? [],
    productDetailTableData: p.productDetailTableData ?? [],
    customerReviews: p.customerReviews ?? [],
    downloadFile,
    viewManufacturersCatalogue: "",
    downloadFiles: {},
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
    id: i,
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
  companyName: string;
  tagline: string;
  dubaiPhone: string;
  omanPhone: string;
  bahrainPhone: string;
  email: string;
  navigationLinks: { label: string; path: string }[];
  socialLinks: { linkedin?: string; instagram?: string };
}

export async function getSiteSettings(): Promise<ISiteSettings | null> {
  const res = await fetch(`${STRAPI_URL}/api/globals/site-settings`);
  if (!res.ok) return null;
  const a = await res.json();
  if (!a) return null;
  return {
    companyName: a.companyName ?? "",
    tagline: a.tagline ?? "",
    dubaiPhone: a.dubaiPhone ?? "",
    omanPhone: a.omanPhone ?? "",
    bahrainPhone: a.bahrainPhone ?? "",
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
  const res = await fetch(
    `${STRAPI_URL}/api/pages?where[slug][equals]=${slug}&depth=1${draftParam}`
  );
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
    puckLayout: a.puckLayout ?? null,
    sections: (a.sections ?? []).map((s: any) => ({
      ...s,
      __component: BLOCK_TYPE_MAP[s.blockType] ?? s.blockType,
      content: s.content ? (marked.parse(s.content) as string) : "",
      url: imageUrl(s.image) ?? s.url ?? undefined,
    })),
  };
}
