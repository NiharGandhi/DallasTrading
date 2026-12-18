// Start the published homepage request while the main bundle downloads.
(() => {
  const cms = document.currentScript.dataset.cms;
  // Share candidates with React so the preload and the rendered image match.
  window.dallasImage = (src, hero) => {
    if (!cms.startsWith("https://") || typeof src !== "string" || !src.startsWith(cms + "/api/media/file/") ||
        !/\.(png|jpe?g|webp)$/i.test(src)) return {};
    const path = encodeURIComponent(new URL(src).pathname);
    const widths = hero ? [640, 828, 1080, 1200] : [96, 128, 256, 384, 640, 828];
    return {
      sizes: hero ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 75vw, 320px",
      srcSet: widths.map(w => cms + "/_next/image?url=" + path + "&w=" + w + "&q=75 " + w + "w").join(", ")
    };
  };
  if (!/^\/(home\/?)?$/.test(location.pathname) ||
      new URLSearchParams(location.search).get("preview") === "true" ||
      !cms.startsWith("https://") || window.homeRequestStarted) return;

  const url = cms + "/api/pages?where[slug][equals]=home&depth=1";
  const response = fetch(url, { priority: "high" }).then(res => res.ok ? res : null).catch(() => null);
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
    const image = window.dallasImage(src, true);
    if (image.srcSet) {
      link.imageSizes = image.sizes;
      link.imageSrcset = image.srcSet;
    }
    link.href = src;
    document.head.appendChild(link);
  }).catch(() => {}); // Rendering still uses the regular CMS response.
})();
