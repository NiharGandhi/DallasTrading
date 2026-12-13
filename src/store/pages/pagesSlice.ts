import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IPageData, getPage } from "../../services/strapiService";

export const fetchAsyncPage = createAsyncThunk(
  "pages/fetchAsyncPage",
  async ({ slug, preview = false }: { slug: string; preview?: boolean }) => {
    const page = await getPage(slug, preview);
    const key = preview ? `${slug}__preview` : slug;
    return { slug: key, page };
  }
);

const initialState: {
  pages: { [slug: string]: IPageData };
  loading: { [slug: string]: boolean };
} = { pages: {}, loading: {} };

const pagesSlice = createSlice({
  name: "pages",
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchAsyncPage.pending, (state, { meta }) => {
        const key = meta.arg.preview ? `${meta.arg.slug}__preview` : meta.arg.slug;
        return { ...state, loading: { ...state.loading, [key]: true } };
      })
      .addCase(fetchAsyncPage.fulfilled, (state, { payload }) => ({
        ...state,
        loading: { ...state.loading, [payload.slug]: false },
        pages: payload.page
          ? { ...state.pages, [payload.slug]: payload.page }
          : state.pages,
      }));
  },
});

export default pagesSlice.reducer;
