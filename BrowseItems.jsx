import React from "react";
import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ItemCard from "../components/ItemCard.jsx";

const emptyFilters = {
  type: "",
  category: "",
  place: "",
  from: "",
  to: "",
  q: ""
};

export default function BrowseItems() {
  const { accessToken } = useAuth();
  const [filters, setFilters] = useState(emptyFilters);
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadItems(nextPage = page, nextFilters = filters) {
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(nextFilters)) {
      if (value) params.set(key, value);
    }
    params.set("page", nextPage);
    params.set("limit", 12);

    try {
      const data = await api(`/items?${params.toString()}`, {
        token: accessToken
      });
      setItems(data.items || []);
      setPages(data.pages || 1);
      setPage(nextPage);
    } catch (err) {
      setError(err.message);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems(1, filters);
    // Initial load; filter changes are applied when the form is submitted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function update(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value });
  }

  function handleSearch(event) {
    event.preventDefault();
    loadItems(1, filters);
  }

  function clearFilters() {
    setFilters(emptyFilters);
    loadItems(1, emptyFilters);
  }

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Campus community</p>
          <h1>Lost something? Found something?</h1>
          <p>
            Search campus listings, post an item, or help reunite something
            important with its owner.
          </p>
        </div>
      </section>

      <section className="browse-section">
        <form className="filter-panel" onSubmit={handleSearch}>
          <label>
            Search
            <input
              name="q"
              value={filters.q}
              onChange={update}
              placeholder="Title, description, or place"
            />
          </label>

          <label>
            Type
            <select name="type" value={filters.type} onChange={update}>
              <option value="">Lost and found</option>
              <option value="lost">Lost</option>
              <option value="found">Found</option>
            </select>
          </label>

          <label>
            Category
            <input
              name="category"
              value={filters.category}
              onChange={update}
              placeholder="Keys, books, electronics…"
            />
          </label>

          <label>
            Place
            <input
              name="place"
              value={filters.place}
              onChange={update}
              placeholder="Library, cafeteria…"
            />
          </label>

          <label>
            From date
            <input
              type="date"
              name="from"
              value={filters.from}
              onChange={update}
            />
          </label>

          <label>
            To date
            <input
              type="date"
              name="to"
              value={filters.to}
              onChange={update}
            />
          </label>

          <div className="filter-actions">
            <button className="button button-primary" type="submit">
              Search items
            </button>
            <button
              className="button button-quiet"
              type="button"
              onClick={clearFilters}
            >
              Clear
            </button>
          </div>
        </form>

        <div className="section-heading">
          <div>
            <p className="eyebrow">Latest listings</p>
            <h2>Campus items</h2>
          </div>
          <span className="muted">{items.length} shown</span>
        </div>

        {error && <p className="error-message">{error}</p>}
        {loading && <p className="message">Loading listings…</p>}

        {!loading && !error && items.length === 0 && (
          <p className="empty-state">
            No matching items yet. Try changing your filters.
          </p>
        )}

        {!loading && items.length > 0 && (
          <div className="item-grid">
            {items.map(item => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}

        <div className="pagination">
          <button
            className="button button-quiet"
            disabled={page <= 1 || loading}
            onClick={() => loadItems(page - 1)}
          >
            Previous
          </button>
          <span>Page {page} of {pages}</span>
          <button
            className="button button-quiet"
            disabled={page >= pages || loading}
            onClick={() => loadItems(page + 1)}
          >
            Next
          </button>
        </div>
      </section>
    </>
  );
}

