import { IStore } from "../../utils/models/store.model";

export const getSearchResultsFilterData = (state: IStore) => state.searchResults.searchResultsFilterData;

export const getSearchResultsLoader = (state: IStore) =>
  state.searchResults.loader;

export const getSearchValue = (state: IStore) => state.searchResults.searchVal;
