import type { ISiteSettings } from "../../services/strapiService";
import type { IContactUsData } from "../../utils/models/contact-us.model";
import type { IMenuItems } from "../../utils/models/menu.model";

export function officeFor(rows: IContactUsData[], id?: string) {
  return rows.find(row => id && String(row.id) === String(id))
    || rows.find(row => /\bdubai\b/i.test(row.name)) || rows[0];
}

const aliases: Record<string, string> = { "/": "/home", "/products": "/our-products", "/about-us": "/about" };

export function menuLinks(settings: ISiteSettings | null, fallback: IMenuItems[]) {
  const links = (settings?.navigationLinks || [])
    .filter(({ label, path }) => label?.trim() && /^(?:\/(?!\/)|https:\/\/[^/])/i.test(path) && !/[\s\\]/.test(path))
    .map(({ label, path }, id) => ({ id, name: label, path: aliases[path] || path }));
  return links.length ? links : fallback.map(item => ({ ...item, path: item.path.replace(/^\.\//, "/") }));
}
