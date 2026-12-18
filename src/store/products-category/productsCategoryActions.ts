import { IStore } from "../../utils/models/store.model";

// image field is now a Payload media URL (or legacy webpack key as fallback)
export const getProductsCategoryData = (state: IStore) =>
  state.productsCategory.productsCategoryData;

export const getProductsCategoryLoader = (state: IStore) =>
  state.productsCategory.loader;
