import React from "react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ItemCard from "../components/ItemCard.jsx";

export default function ItemDetails() {
  const { id } = useParams();
  const { user, accessToken } = useAuth();

  const [item, setItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [claimMessage, setClaimMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const data = await api(`/items/${id}`);
        if (active) setItem(data.item);

        if (data.item?.type === "lost") {
          const matchData = await api(`/items/${id}/matches`);
          if (active) setMatches(matchData.matches || []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  async function submitClaim(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      await api(`/items/${id}/claims`, {
        method: "POST",
        token: accessToken,
        body: { message: claimMessage }
      });
      setNotice("Your claim was submitted. The item owner can review it.");
      setClaimMessage("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="message">Loading item…</p>;
  if (error && !item) return <p className="error-message">{error}</p>;
  if (!item) return <p className="empty-state">Item not found.</p>;

  const isOwner = user && user._id === item.owner?._id;

  return (
    <>
      <Link className="back-link" to="/">← Back to listings</Link>

      <article className="detail-card">
        {item.photoUrl && (
          <img className="detail-photo" src={item.photoUrl} alt={item.title} />
        )}

        <div className="detail-content">
          <div className="item-card-topline">
            <span className={`badge badge-${item.type}`}>{item.type}</span>
            <span className={`status status-${item.status}`}>{item.status}</span>
          </div>

          <h1>{item.title}</h1>
          <p className="detail-description">{item.description}</p>

          <dl className="detail-facts">
            <div><dt>Category</dt><dd>{item.category}</dd></div>
            <div><dt>Place</dt><dd>{item.place}</dd></div>
            <div>
              <dt>Date {item.type}</dt>
              <dd>{new Date(item.itemDate).toLocaleDateString()}</dd>
            </div>
            <div><dt>Posted by</dt><dd>{item.owner?.name || "Campus user"}</dd></div>
          </dl>

          {error && <p className="error-message">{error}</p>}
          {notice && <p className="success-message">{notice}</p>}

          {user && item.type === "found" && item.status === "open" && !isOwner && (
            <form className="claim-form form-stack" onSubmit={submitClaim}>
              <h2>Claim this item</h2>
              <p className="muted">
                Explain how you can identify or verify that it belongs to you.
              </p>
              <label>
                Claim message
                <textarea
                  rows={4}
                  minLength={10}
                  maxLength={600}
                  value={claimMessage}
                  onChange={event => setClaimMessage(event.target.value)}
                  required
                />
              </label>
              <button className="button button-primary" disabled={busy}>
                {busy ? "Submitting…" : "Submit claim"}
              </button>
            </form>
          )}

          {!user && item.type === "found" && item.status === "open" && (
            <p className="muted">
              <Link to="/login">Log in</Link> to submit a claim.
            </p>
          )}
        </div>
      </article>

      {item.type === "lost" && (
        <section className="matches-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Match suggestions</p>
              <h2>Possible found items</h2>
            </div>
            <span className="muted">Same category and within 7 days</span>
          </div>

          {matches.length > 0 ? (
            <div className="item-grid">
              {matches.map(match => <ItemCard key={match._id} item={match} />)}
            </div>
          ) : (
            <p className="empty-state">
              No likely matches yet. Check back as new found items are posted.
            </p>
          )}
        </section>
      )}
    </>
  );
}

