import { scope } from "../../../services/chatScope";

export const defaults = {
  name: "Dallas Assistant",
  logo: "",
  color: "#003c75",
  accent: "#df263b",
  welcome: "Hello! How can I help you today?",
  returning: "Welcome back, {name}! How can I help you today?",
  placeholder: "Ask about products or offices…",
  fallback: scope,
  suggestions: "Explore products\nDubai office\nCareer opportunities",
  teaser: "Need help finding a product?",
  tease: true,
  delay: 3,
  auto: true,
  openDelay: 0,
  left: false,
  large: false,
  logoBubble: false,
};
export type Config = typeof defaults;

export function normalize(input: unknown): Config {
  const result = { ...defaults };
  if (!input || typeof input !== "object") return result;
  for (const key of Object.keys(defaults) as (keyof Config)[]) {
    const value = (input as Partial<Config>)[key];
    if (typeof value !== typeof defaults[key]) continue;
    if (typeof value === "boolean") Object.assign(result, { [key]: value });
    if (typeof value === "number" && Number.isFinite(value))
      Object.assign(result, { [key]: Math.min(60, Math.max(0, value)) });
    if (typeof value !== "string") continue;
    if (key === "logo" && !/^\/api\/media\/file\/[\w.%()-]+$/i.test(value))
      continue;
    if ((key === "color" || key === "accent") && !/^#[0-9a-f]{6}$/i.test(value))
      continue;
    if (value.trim() || key === "suggestions")
      Object.assign(result, {
        [key]: value.trim().slice(0, key === "name" ? 32 : 400),
      });
  }
  return result;
}
