import { useEffect, useState } from "react";
import { getProductCategories } from "../../../services/strapiService";
import { IProductsCategoryData } from "../../../utils/models/productsCategory.model";

let pending: Promise<IProductsCategoryData[]> | undefined;

export function useCategories() {
  const [categories, setCategories] = useState<IProductsCategoryData[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    const load = () => {
      pending ??= getProductCategories().finally(() => { pending = undefined; });
      pending.then(rows => { if (active) { setCategories(rows); setFailed(false); } })
        .catch(() => { if (active) setFailed(true); });
    };
    load();
    window.addEventListener("focus", load);
    return () => { active = false; window.removeEventListener("focus", load); };
  }, []);
  return { categories, failed };
}
