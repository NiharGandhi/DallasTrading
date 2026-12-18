// Start the published homepage request while the main bundle downloads.
(() => {
  const cms = document.currentScript.dataset.cms;
  if (!/^\/(home\/?)?$/.test(location.pathname) ||
      new URLSearchParams(location.search).get("preview") === "true" ||
      !cms.startsWith("https://") || window.homeRequestStarted) return;

  const url = cms + "/api/pages?where[slug][equals]=home&depth=1";
  const response = fetch(url).then(res => res.ok ? res : null).catch(() => null);
  window.homeRequest = { url, response };
  response.then(async res => {
    if (!res) return;
    const page = (await res.clone().json()).docs?.[0];
    const first = page?.puckLayout?.content?.[0];
    const src = first?.props?.slides?.[0]?.imageUrl;
    if (first?.type !== "HeroCarousel" || !src || new URL(src, location.href).origin !== new URL(cms).origin) return;
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.fetchPriority = "high";
    link.href = src;
    document.head.appendChild(link);
  }).catch(() => {}); // Rendering still uses the regular CMS response.
})();
