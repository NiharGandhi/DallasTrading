import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { ISearchResultsData } from "../../utils/models/search-results.model";
import { catalogue } from "../../services/catalogue";
import { search } from "../../services/catalogueMatch";

export const fetchAsyncSearchResultsData = createAsyncThunk(
  "searchResults/fetchAsyncSearchResultsData",
  () => catalogue(true)
);

const initialState: {
  searchResultsData: ISearchResultsData[];
  searchResultsFilterData: ISearchResultsData[];
  failed: boolean;
  loader: boolean;
  searchVal: string;
} = {
  searchResultsData: [],
  searchResultsFilterData: [],
  failed: false,
  loader: false,
  searchVal: "",
};

const searchResultsSlice = createSlice({
  name: "searchResults",
  initialState: initialState,
  reducers: {
    handleSearchValueChange: (state, { payload }) => {
      return {
        ...state,
        searchVal: payload,
        searchResultsFilterData: search(state.searchResultsData, payload),
      };
    },
    setSearchResultsDataToInitial: (state) => {
      return { ...state, searchResultsFilterData: [], searchVal: "" };
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchAsyncSearchResultsData.pending, (state) => ({
        ...state,
        failed: false,
        loader: true,
      }))
      .addCase(fetchAsyncSearchResultsData.fulfilled, (state, { payload }) => ({
        ...state,
        searchResultsFilterData: search(payload, state.searchVal),
        searchResultsData: payload,
        loader: false,
      }))
      .addCase(fetchAsyncSearchResultsData.rejected, state => ({ ...state, failed: true, loader: false, searchResultsData: [], searchResultsFilterData: [] }));
  },
});

export const { handleSearchValueChange, setSearchResultsDataToInitial } =
  searchResultsSlice.actions;

export default searchResultsSlice.reducer;
