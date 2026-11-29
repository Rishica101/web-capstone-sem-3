import React from "react";
import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ItemCard from "../components/ItemCard.jsx";

export default function AdminDashboard() {
  const { accessToken } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadItems() {
    setLoading(true);
    setError("");

    try {
      const data = await api("/admin/items", { token: accessToken });
      setItems(data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, [accessToken]);

  async function removeItem(item) {
    const confirmed = window.confirm(
      `Remove the listing "${item.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await api(`/admin/items/${item._id}`, {
        method: "DELETE",
        token: accessToken
      });
      setItems(current => current.filter(entry => entry._id !== item._id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="section-heading dashboard-heading">
        <div>
          <p className="eyebrow">Moderation</p>
          <h1>Admin dashboard</h1>
          <p className="muted">
            Review listings and remove fake or inappropriate posts.
          </p>
        </div>
        <button className="button button-quiet" onClick={loadItems}>
          Refresh
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}
      {loading && <p className="message">Loading listings…</p>}

      {!loading && !items.length && (
        <p className="empty-state">There are no listings to review.</p>
      )}

      {!loading && items.length > 0 && (
        <div className="admin-item-grid">
          {items.map(item => (
            <div className="admin-item" key={item._id}>
              <ItemCard item={item} />
              <div className="admin-item-footer">
                <span className="muted">
                  Posted by {item.owner?.name || "Unknown user"}
                </span>
                <button
                  className="button button-danger"
                  onClick={() => removeItem(item)}
                >
                  Remove listing
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

