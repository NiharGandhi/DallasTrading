const DEFAULT_TITLE = "Dallas Trading Co. LLC | Electrical Products & Industrial Solutions";
const DEFAULT_DESCRIPTION =
  "Dallas Trading Co. LLC — trusted distributor of high-quality electrical products and industrial solutions across the GCC since 1995.";

export function setSeoMeta(title?: string | null, description?: string | null): void {
  if (document.head.querySelector('meta[name="seo-route"]')) return;
  document.title = title || DEFAULT_TITLE;

  let metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (!metaDesc) {
    metaDesc = document.createElement("meta");
    metaDesc.name = "description";
    document.head.appendChild(metaDesc);
  }
  metaDesc.content = description || DEFAULT_DESCRIPTION;
}
