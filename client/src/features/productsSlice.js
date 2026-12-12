import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../api";

export const fetchProducts = createAsyncThunk("products/fetch", () => api("/products"));

const productsSlice = createSlice({
  name: "products",
  initialState: { items: [], status: "idle", error: null },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchProducts.pending, state => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "ready";
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  }
});

export const selectProducts = state => state.products;

export default productsSlice.reducer;
