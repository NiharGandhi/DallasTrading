import { IStore } from "../../utils/models/store.model";

// image field is now a Payload media URL (or legacy webpack key as fallback)
export const getProductsData = (state: IStore) =>
  state.products.productsData;

export const getProductCategoryName = (state: IStore) =>
  state.products.productCategory;

export const getProductsLoader = (state: IStore) => state.products.loader;
