import axios from "axios";
import type { Book } from "../redux/types/types";

const API_URL = "http://localhost:8080/books";

export const fetchBooksApi = async (): Promise<Book[]> => {
  const res = await axios.get<Book[]>(API_URL);
  return res.data;
};

export const addBookApi = async (book: Omit<Book, "id">): Promise<Book> => {
  const res = await axios.post<Book>(API_URL, book);
  return res.data;
};

export const updateBookApi = async (
  id: number,
  updates: Partial<Book>
): Promise<Book> => {
  const res = await axios.put<Book>(`${API_URL}/${id}`, updates);
  return res.data;
};

export const deleteBookApi = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};
