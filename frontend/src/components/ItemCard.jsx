import React from "react";
import { Link } from "react-router-dom";

export default function ItemCard({ item }) {
  return (
    <article className="item-card">
      <Link to={`/items/${item._id}`} className="item-card-link">
        {item.photoUrl ? (
          <img
            className="item-photo"
            src={item.photoUrl}
            alt={item.title}
            loading="lazy"
          />
        ) : (
          <div className="item-photo item-photo-placeholder">
            No photo
          </div>
        )}

        <div className="item-card-content">
          <div className="item-card-topline">
            <span className={`badge badge-${item.type}`}>
              {item.type}
            </span>
            <span className="item-date">
              {new Date(item.itemDate).toLocaleDateString()}
            </span>
          </div>

          <h2>{item.title}</h2>
          <p className="item-summary">{item.description}</p>

          <div className="item-meta">
            <span>{item.category}</span>
            <span>{item.place}</span>
          </div>

          <span className={`status status-${item.status}`}>
            {item.status}
          </span>
        </div>
      </Link>
    </article>
  );
}

