import React from "react";
import { ImageField } from "../custom-fields";
import { useCategories } from "./CategoryPicker";
import type { ProductCard } from "./ProductsPreviewBlock";
import styles from "./ProductCardsField.module.scss";

export function ProductCardsField({ value = [], onChange }: {
  value: ProductCard[];
  onChange: (cards: ProductCard[]) => void;
}) {
  const { categories, failed } = useCategories();
  function move(index: number, step: number) {
    const cards = [...value];
    cards.splice(index + step, 0, ...cards.splice(index, 1));
    onChange(cards);
  }
  return <div className={styles.cards}>
    <strong>Featured categories</strong>
    <small>These positions apply to the homepage only.</small>
    {failed && <p role="alert">Could not load categories. Refresh to try again.</p>}
    {value.map((card, i) => {
      const current = categories?.find(c => c.id === card.linkId);
      const custom = card.source === "custom";
      const title = (custom && card.altText) || current?.title || card.altText || "Choose category";
      const photo = (custom && card.imageUrl) || current?.image || card.imageUrl;
      const change = (updates: Partial<ProductCard>) =>
        onChange(value.map((item, index) => index === i ? { ...item, ...updates } : item));
      return <details key={i} open={!card.linkId || undefined}>
        <summary>{photo && <img src={photo} alt="" />} {i + 1}. {title}</summary>
        <div className={styles.fields}>
          <label>Product category
            <select disabled={!categories} value={current?.id || ""} onChange={e => {
              const next = categories?.find(c => c.id === e.target.value);
              if (next) change({ linkId: next.id, source: "category", altText: next.title, imageUrl: next.image, info: next.info });
            }}>
              <option disabled value="">Choose a category</option>
              {categories?.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
          <label><input type="checkbox" checked={custom} onChange={e => change(e.target.checked
            ? { source: "custom", altText: current?.title || card.altText, imageUrl: current?.image || card.imageUrl, info: current?.info || card.info }
            : { source: "category" })} /> Customize this homepage card</label>
          {custom ? <>
            <ImageField value={card.imageUrl} onChange={imageUrl => change({ imageUrl })} />
            <label>Title<input value={card.altText} onChange={e => change({ altText: e.target.value })} /></label>
            <label>Description<textarea rows={5} value={card.info} onChange={e => change({ info: e.target.value })} /></label>
          </> : <>
            <small>Uses the saved category photo and text. Choosing another photo customizes this card only.</small>
            <ImageField value={current?.image || card.imageUrl} onChange={imageUrl => change({
              source: "custom", imageUrl, altText: title, info: current?.info ?? card.info,
            })} />
          </>}
          <div className={styles.actions}>
            <button type="button" disabled={!i} onClick={() => move(i,-1)}>↑ Up</button>
            <button type="button" disabled={i === value.length-1} onClick={() => move(i,1)}>↓ Down</button>
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))}>Remove</button>
          </div>
        </div>
      </details>;
    })}
    <button type="button" onClick={() => onChange([...value, { linkId: "", altText: "", imageUrl: "", info: "", source: "category" }])}>+ Add category</button>
  </div>;
}
