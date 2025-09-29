import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../redux/stores/index";
import {
  fetchBooks,
  addBook,
  updateBook,
  deleteBook,
} from "../redux/slices/bookSlice";
import type { Book } from "../redux/types/types";

export default function BookManager() {
  const dispatch = useDispatch<AppDispatch>();
  const { books } = useSelector((state: RootState) => state.books);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [year, setYear] = useState<number | "">("");
  const [category, setCategory] = useState("");
  const [errors, setErrors] = useState<{
    title?: string;
    author?: string;
    year?: string;
    category?: string;
  }>({});
  const [editBookId, setEditBookId] = useState<number | null>(null);

  const [searchText, setSearchText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortOption, setSortOption] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchBooks());
  }, [dispatch]);

  const resetForm = () => {
    setTitle("");
    setAuthor("");
    setYear("");
    setCategory("");
    setErrors({});
    setEditBookId(null);
  };

  const handleAddClick = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const handleAddOrUpdateBook = () => {
    const newErrors: {
      title?: string;
      author?: string;
      year?: string;
      category?: string;
    } = {};

    if (!title.trim()) newErrors.title = "Tiêu đề không được để trống";
    if (!author.trim()) newErrors.author = "Tác giả không được để trống";
    if (year === "") newErrors.year = "Năm xuất bản không được bỏ trống";
    if (year < 0) newErrors.year = "Năm xuất bản không hợp lệ";
    if (!category.trim()) newErrors.category = "Thể loại không được để trống";

    const duplicate = books.some(
      (b) => b.title.trim().toLowerCase() === title.trim().toLowerCase() && b.id !== editBookId
    );
    if (duplicate) newErrors.title = "Sách đã tồn tại";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    if (editBookId !== null) {
      dispatch(
        updateBook({
          id: editBookId,
          updates: {
            title: title.trim(),
            author: author.trim(),
            year: Number(year),
            category: category.trim(),
          },
        })
      );
    } else {
      dispatch(
        addBook({
          title: title.trim(),
          author: author.trim(),
          year: Number(year),
          category: category.trim(),
        })
      );
    }

    closeModal();
  };

  const handleEditClick = (book: Book) => {
    setTitle(book.title);
    setAuthor(book.author);
    setYear(book.year);
    setCategory(book.category);
    setEditBookId(book.id);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: number) => {
    if (window.confirm("Are you sure you want to delete this book?")) {
      dispatch(deleteBook(id));
    }
  };

  const existingCategories = Array.from(new Set(books.map((b) => b.category))).sort();

  const displayedBooks = books
    .filter((b) => {
      if (categoryFilter && b.category !== categoryFilter) return false;
      if (searchText && !b.title.toLowerCase().includes(searchText.toLowerCase()))
        return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortOption) {
        case "titleAsc":
          return a.title.localeCompare(b.title);
        case "titleDesc":
          return b.title.localeCompare(a.title);
        case "yearAsc":
          return a.year - b.year;
        case "yearDesc":
          return b.year - a.year;
        default:
          return 0;
      }
    });

  return (
    <div style={{ backgroundColor: "#f3f4f6", width: "800px" }} className="p-4 mx-auto">
      <h2 className="mb-4 text-start">📚 Book Manager</h2>

      <button
        className="btn text-white mb-3"
        style={{ backgroundColor: "#1976d2", marginLeft: "-640px" }}
        onClick={handleAddClick}
      >
        Add Book
      </button>

      <div className="bg-white rounded-3 shadow-sm p-3 mb-3 d-flex align-items-end gap-3">
        <input
          type="text"
          placeholder="Search by title"
          className="form-control"
          style={{ flex: 1 }}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />

        <select
          className="form-select"
          style={{ width: "145px" }}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All</option>
          {existingCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ width: "180px" }}
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
        >
          <option value="">None</option>
          <option value="titleAsc">Title A → Z</option>
          <option value="titleDesc">Title Z → A</option>
          <option value="yearAsc">Year ↑</option>
          <option value="yearDesc">Year ↓</option>
        </select>

        <button
          className="btn btn-outline-primary"
          onClick={() => {
            setSearchText("");
            setCategoryFilter("");
            setSortOption("");
          }}
        >
          Clear
        </button>
      </div>

      <div className="row g-3 w-100">
        {displayedBooks.map((book) => (
          <div key={book.id} className="col-6">
            <div className="card p-3 d-flex flex-row justify-content-between align-items-center">
              <div>
                <h4 className="mb-1 text-start">{book.title}</h4>
                <p className="mb-0">
                  Author: {book.author} • Year: {book.year} • Category: {book.category}
                </p>
              </div>
              <div className="d-flex gap-2">
                <button
                  className="btn btn-light p-1"
                  onClick={() => handleEditClick(book)}
                >
                  🖊️
                </button>
                <button
                  className="btn btn-light p-1"
                  onClick={() => handleDeleteClick(book.id)}
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "0.5rem",
              width: "400px",
              padding: "1.5rem",
            }}
          >
            <h5>{editBookId ? "Edit Book" : "Add Book"}</h5>

            <input
              type="text"
              className={`form-control mb-3 ${errors.title ? "is-invalid" : ""}`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={errors.title || "Title"}
            />

            <input
              type="text"
              className={`form-control mb-3 ${errors.author ? "is-invalid" : ""}`}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder={errors.author || "Author"}
            />

            <input
              type="number"
              className={`form-control mb-3 ${errors.year ? "is-invalid" : ""}`}
              value={year}
              onChange={(e) => setYear(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder={errors.year || "Year"}
            />

            <input
              type="text"
              className={`form-control mb-3 ${errors.category ? "is-invalid" : ""}`}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder={errors.category || "Category"}
            />

            <div className="d-flex justify-content-end gap-2">
              <button className="btn btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleAddOrUpdateBook}>
                {editBookId ? "Save Changes" : "Add Book"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
