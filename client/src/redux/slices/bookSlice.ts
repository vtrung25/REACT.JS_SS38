import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import {
  fetchBooksApi,
  addBookApi,
  updateBookApi,
  deleteBookApi,
} from "../../apis/api";
import type { Book } from "../types/types";

export const fetchBooks = createAsyncThunk<Book[]>(
  "books/fetchBooks",
  async () => {
    return fetchBooksApi();
  }
);

export const addBook = createAsyncThunk<Book, Omit<Book, "id">>(
  "books/addBook",
  async (book) => {
    return addBookApi(book);
  }
);

export const updateBook = createAsyncThunk<
  Book,
  { id: number; updates: Partial<Book> }
>("books/updateBook", async ({ id, updates }) => {
  return updateBookApi(id, updates);
});

export const deleteBook = createAsyncThunk<number, number>(
  "books/deleteBook",
  async (id) => {
    await deleteBookApi(id);
    return id;
  }
);

interface BookState {
  books: Book[];
  status: "idle" | "loading" | "failed";
  error: string | null;
}

const initialState: BookState = {
  books: [],
  status: "idle",
  error: null,
};

const bookSlice = createSlice({
  name: "books",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchBooks.fulfilled, (state, action: PayloadAction<Book[]>) => {
        state.status = "idle";
        state.books = action.payload;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || null;
      })
      .addCase(addBook.fulfilled, (state, action: PayloadAction<Book>) => {
        state.books.push(action.payload);
      })
      .addCase(updateBook.fulfilled, (state, action: PayloadAction<Book>) => {
        const index = state.books.findIndex((b) => b.id === action.payload.id);
        if (index !== -1) state.books[index] = action.payload;
      })
      .addCase(deleteBook.fulfilled, (state, action: PayloadAction<number>) => {
        state.books = state.books.filter((b) => b.id !== action.payload);
      });
  },
});

export default bookSlice.reducer;
