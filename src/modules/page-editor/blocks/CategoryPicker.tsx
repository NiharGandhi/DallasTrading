import React, { useEffect, useState } from "react";
import { getProductCategories } from "../../../services/strapiService";
import { IProductsCategoryData } from "../../../utils/models/productsCategory.model";

let pending: Promise<IProductsCategoryData[]> | undefined;

export function useCategories() {
  const [categories, setCategories] = useState<IProductsCategoryData[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    pending ??= getProductCategories().finally(() => { pending = undefined; });
    pending.then(rows => { if (active) setCategories(rows); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);
  return { categories, failed };
}

export function CategoryPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { categories, failed } = useCategories();
  const selected = categories?.find(c => c.id === value);
  return (
    <label style={{ display: "grid", gap: 8 }}>
      Product category
      <select value={selected?.id ?? ""} disabled={!categories}
        style={{ width: "100%", padding: 9, font: "inherit" }}
        onChange={e => onChange(e.target.value)}>
        <option value="" disabled>{failed ? "Unable to load categories" : categories ? "Choose a category" : "Loading…"}</option>
        {categories?.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
      </select>
      {selected?.image && <img alt={selected.title} src={selected.image}
        style={{ width: "100%", height: 100, objectFit: "contain" }} />}
    </label>
  );
}
