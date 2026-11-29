import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ItemCard from "../components/ItemCard.jsx";

export default function MyDashboard() {
  const { accessToken } = useAuth();
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [receivedClaims, setReceivedClaims] = useState([]);
  const [possibleMatches, setPossibleMatches] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");

  const loadDashboard = useCallback(async () => {
    setError("");
    try {
      const [itemData, claimData, receivedData] = await Promise.all([
        api("/items/mine", { token: accessToken }),
        api("/claims/mine", { token: accessToken }),
        api("/claims/for-my-items", { token: accessToken })
      ]);
      const ownedItems = itemData.items || [];
      const lostItems = ownedItems.filter(item => item.type === "lost" && item.status === "open");
      const matchResponses = await Promise.all(lostItems.map(item =>
        api(`/items/${item._id}/matches`, { token: accessToken })
          .then(result => ({ lostItem: item, matches: result.matches || [] }))
          .catch(() => ({ lostItem: item, matches: [] }))
      ));
      setItems(ownedItems);
      setClaims(claimData.claims || []);
      setReceivedClaims(receivedData.claims || []);
      setPossibleMatches(matchResponses.flatMap(result => result.matches.map(match => ({ lostItem: result.lostItem, match }))));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function decideClaim(claimId, status) {
    setWorkingId(claimId);
    setError("");
    setNotice("");
    try {
      await api(`/claims/${claimId}`, {
        method: "PATCH",
        token: accessToken,
        body: { status }
      });
      setNotice(status === "approved"
        ? "Claim approved. The item is now marked resolved. Contact the claimant using the email shown."
        : "Claim rejected.");
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setWorkingId("");
    }
  }

  if (loading) return <p className="message">Loading your dashboard…</p>;

  return (
    <section>
      <div className="section-heading dashboard-heading">
        <div>
          <p className="eyebrow">Your FindIt activity</p>
          <h1>My dashboard</h1>
        </div>
        <button className="button button-quiet" onClick={loadDashboard}>
          Refresh claims
        </button>
        <Link className="button button-primary" to="/items/new">Post an item</Link>
      </div>

      <p className="muted">Check this dashboard for new claims. FindIt currently shows claim updates here; it does not send email or phone notifications.</p>
      {error && <p className="error-message">{error}</p>}
      {notice && <p className="success-message">{notice}</p>}

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Inbox</p>
            <h2>Claims on my found items</h2>
          </div>
          <span className="muted">{receivedClaims.filter(claim => claim.status === "pending").length} pending</span>
        </div>

        {receivedClaims.length ? (
          <div className="claim-list">
            {receivedClaims.map(claim => (
              <article className="claim-card" key={claim._id}>
                <div className="claim-card-heading">
                  <h3><Link to={`/items/${claim.item?._id}`}>{claim.item?.title || "Found item"}</Link></h3>
                  <span className={`status status-${claim.status}`}>{claim.status}</span>
                </div>
                <p>{claim.message}</p>
                <p className="muted">
                  From {claim.requester?.name || "Campus user"}
                  {claim.requester?.email && <> · Contact: <a href={`mailto:${claim.requester.email}`}>{claim.requester.email}</a></>}
                </p>
                <p className="muted">Submitted {new Date(claim.createdAt).toLocaleString()}</p>
                {claim.status === "pending" && (
                  <div className="filter-actions">
                    <button className="button button-primary" disabled={workingId === claim._id} onClick={() => decideClaim(claim._id, "approved")}>
                      {workingId === claim._id ? "Saving…" : "Approve claim"}
                    </button>
                    <button className="button button-danger" disabled={workingId === claim._id} onClick={() => decideClaim(claim._id, "rejected")}>
                      Reject claim
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="empty-state">No one has claimed your found items yet. New claims will appear here.</p>
        )}
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div><p className="eyebrow">Possible matches</p><h2>Found items that may match your lost items</h2></div>
          <span className="muted">{possibleMatches.length} suggestions</span>
        </div>
        {possibleMatches.length ? (
          <div className="item-grid">
            {possibleMatches.map(({ lostItem, match }) => (
              <div key={`${lostItem._id}-${match._id}`}>
                <p className="muted">Possible match for: {lostItem.title}</p>
                <ItemCard item={match} />
              </div>
            ))}
          </div>
        ) : <p className="empty-state">No likely matches yet. When a found listing has the same category, similar title words, and a date within seven days, it will appear here.</p>}
      </section>
      <section className="dashboard-section">
        <div className="section-heading"><h2>My listings</h2><span className="muted">{items.length} total</span></div>
        {items.length ? <div className="item-grid">{items.map(item => <ItemCard key={item._id} item={item} />)}</div> : <p className="empty-state">You have not posted any items yet.</p>}
      </section>

      <section className="dashboard-section">
        <div className="section-heading"><h2>Claims I submitted</h2><span className="muted">{claims.length} total</span></div>
        {claims.length ? (
          <div className="claim-list">
            {claims.map(claim => (
              <article className="claim-card" key={claim._id}>
                <div className="claim-card-heading">
                  <h3><Link to={`/items/${claim.item?._id}`}>{claim.item?.title || "Item listing"}</Link></h3>
                  <span className={`status status-${claim.status}`}>{claim.status}</span>
                </div>
                <p>{claim.message}</p>
                <p className="muted">Submitted {new Date(claim.createdAt).toLocaleDateString()}</p>                {claim.status === "approved" && (
                  <div className="success-message handover-details">
                    <strong>Claim approved — arrange pickup</strong>
                    <p>Suggested pickup place: {claim.item?.handoverPlace || "No pickup place was set. Contact the owner to agree on a campus meeting place."}</p>
                    {claim.item?.owner?.email && <p>Contact {claim.item.owner.name || "the item owner"}: <a href={`mailto:${claim.item.owner.email}`}>{claim.item.owner.email}</a></p>}
                    <p>Coordinate a time directly with the owner before going to the pickup place.</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : <p className="empty-state">You have not submitted any claims yet.</p>}
      </section>
    </section>
  );
}



