import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function CreateItem() {
  const { accessToken } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "lost",
    category: "",
    place: "",
    handoverPlace: "",
    itemDate: new Date().toISOString().slice(0, 10),
    photoUrl: ""
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const result = await api("/items", {
        method: "POST",
        token: accessToken,
        body: form
      });
      navigate(`/items/${result.item._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="form-page">
      <p className="eyebrow">Add a campus listing</p>
      <h1>Post a lost or found item</h1>
      <p className="muted">
        Include enough detail to help the owner or finder recognize the item.
      </p>

      <form onSubmit={handleSubmit} className="form-stack form-card">
        <label>
          Listing type
          <select name="type" value={form.type} onChange={update}>
            <option value="lost">I lost an item</option>
            <option value="found">I found an item</option>
          </select>
        </label>

        <label>
          Item title
          <input
            name="title"
            value={form.title}
            onChange={update}
            minLength={3}
            maxLength={100}
            placeholder="e.g. Blue water bottle"
            required
          />
        </label>

        <label>
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={update}
            maxLength={1500}
            rows={5}
            placeholder="Describe identifying details"
            required
          />
        </label>

        <div className="form-row">
          <label>
            Category
            <input
              name="category"
              value={form.category}
              onChange={update}
              maxLength={50}
              placeholder="e.g. Electronics"
              required
            />
          </label>

          <label>
            Place
            <input
              name="place"
              value={form.place}
              onChange={update}
              maxLength={100}
              placeholder="e.g. Main library"
              required
            />
          </label>
        </div>

        {form.type === "found" && (
          <label>
            Suggested pickup / return place (optional)
            <input
              name="handoverPlace"
              value={form.handoverPlace}
              onChange={update}
              maxLength={120}
              placeholder="e.g. Campus security desk or library reception"
            />
            <small>Only shown to the claimant after you approve their claim.</small>
          </label>
        )}
        <label>
          Date {form.type === "lost" ? "lost" : "found"}
          <input
            type="date"
            name="itemDate"
            value={form.itemDate}
            onChange={update}
            required
          />
        </label>

        <label>
          Photo URL <span className="muted">(optional)</span>
          <input
            type="url"
            name="photoUrl"
            value={form.photoUrl}
            onChange={update}
            placeholder="https://example.com/photo.jpg"
          />
        </label>

        {error && <p className="error-message">{error}</p>}

        <button className="button button-primary" disabled={busy}>
          {busy ? "Publishing…" : "Publish listing"}
        </button>
      </form>
    </section>
  );
}



