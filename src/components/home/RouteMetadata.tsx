import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

const selector = 'meta[name="seo-route"],meta[name="description"],meta[name="keywords"],meta[name="robots"],meta[property^="og:"],meta[property^="article:"],meta[name^="twitter:"],link[rel="canonical"],script[type="application/ld+json"]';

function tag(name: string, content: string) {
  const el = document.createElement("meta");
  el.setAttribute(name.startsWith("og:") ? "property" : "name", name);
  el.content = content;
  document.head.appendChild(el);
}

export default function RouteMetadata() {
  const { pathname, search } = useLocation();
  const preview = new URLSearchParams(search).get("preview") === "true";
  const route = pathname.replace(/\/+$/, "").replace(/^\/home$/, "") || "/";
  useLayoutEffect(() => {
    const initial = document.head.querySelector<HTMLMetaElement>('meta[name="seo-route"]');
    if (!preview && initial?.content === route) return;
    const clear = () => document.head.querySelectorAll(selector).forEach(el => el.remove());
    clear();
    document.title = "Dallas Trading Co. LLC";
    if (preview || /^\/editor(\/|$)/.test(route)) {
      tag("robots", "noindex, nofollow");
      return;
    }
    const link = document.createElement("link");
    link.rel = "canonical";
    link.href = "https://www.dallastrading.net" + route;
    document.head.appendChild(link);
    const controller = new AbortController();
    fetch("/seo-current" + (route === "/" ? "/home" : route) + ".json", {signal:controller.signal,cache:"no-cache"})
      .then(response => response.ok && response.headers.get("content-type")?.includes("application/json") ? response.json() : null)
      .then(data => {
        if (controller.signal.aborted || data?.route !== route) return;
        clear();
        tag("seo-route", route);
        document.title = data.title;
        link.href = data.canonical;
        document.head.appendChild(link);
        Object.entries(data.tags as Record<string,string>).forEach(([key,value]) => tag(key,value));
        if (data.schema) {
          const script = document.createElement("script");
          script.type = "application/ld+json";
          script.textContent = JSON.stringify(data.schema);
          document.head.appendChild(script);
        }
      }).catch(() => { /* Keep the page component's fallback when offline. */ });
    return () => controller.abort();
  }, [route, preview]);
  return null;
}
