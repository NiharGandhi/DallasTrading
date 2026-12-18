import { getAllProducts, getProductCategories } from "./strapiService";
import { ISearchResultsData } from "../utils/models/search-results.model";

let pending: Promise<ISearchResultsData[]> | undefined;
let cached: ISearchResultsData[] = [];
let expires = 0;

export function catalogue(refresh = false): Promise<ISearchResultsData[]> {
  if (!refresh && Date.now() < expires) return Promise.resolve(cached);
  if (!pending) {
    pending = Promise.all([getAllProducts(), getProductCategories()]).then(([products, categories]) => {
      cached = [
        ...categories.filter(c => c.id && c.title).map(c => ({
          ...c, isCategory: true, productCategoryId: c.id, productCategory: "Category", company: "",
        })),
        ...products.filter(p => p.productCategoryId && p.id && p.title),
      ];
      expires = Date.now() + 60000;
      return cached;
    }).finally(() => { pending = undefined; });
  }
  return pending;
}

export function resultPath(item: ISearchResultsData) {
  return "/our-products/" + encodeURIComponent(item.productCategoryId) +
    (item.isCategory ? "" : "/" + encodeURIComponent(item.id));
}
