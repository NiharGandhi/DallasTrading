import { useSelector } from "react-redux";
import { IStore } from "../../utils/models/store.model";

const filename = "DALLAS CATALOGUE & COMPANY PROFILE.pdf";

async function download(url?: string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = "/" + filename;
  if (url) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("PDF unavailable");
      const blobUrl = URL.createObjectURL(await response.blob());
      link.href = blobUrl;
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch {
      window.location.assign(url);
      return;
    }
  }
  link.click();
}

export default function BrochureButton({ className, hero }: { className: string; hero?: boolean }) {
  const settings = useSelector((state: IStore) => state.siteSettings.settings);
  return <button type="button" className={className} onClick={() => download(settings?.brochure)}>
    {hero ? "Download Catalogue" : settings?.brochureLabel || "Download Brochure"}
  </button>;
}
