import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api.js";

export default function Navbar() {
  const { user, accessToken, logout } = useAuth();
  const navigate = useNavigate();
  const [noticeCount, setNoticeCount] = useState(0);

  useEffect(() => {
    if (!user || !accessToken) {
      setNoticeCount(0);
      return undefined;
    }

    let active = true;
    async function refreshNotices() {
      try {
        const [claimsData, itemsData] = await Promise.all([
          api("/claims/for-my-items", { token: accessToken }),
          api("/items/mine", { token: accessToken })
        ]);
        const pendingClaims = (claimsData.claims || []).filter(claim => claim.status === "pending").length;
        const lostItems = (itemsData.items || []).filter(item => item.type === "lost" && item.status === "open");
        const matchResults = await Promise.all(
          lostItems.map(item => api(`/items/${item._id}/matches`, { token: accessToken }).catch(() => ({ matches: [] })))
        );
        const matches = matchResults.reduce((total, result) => total + (result.matches || []).length, 0);
        if (active) setNoticeCount(pendingClaims + matches);
      } catch {
        if (active) setNoticeCount(0);
      }
    }

    refreshNotices();
    const timer = window.setInterval(refreshNotices, 30000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [user, accessToken]);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/">
        FindIt
        <span>Campus Lost &amp; Found</span>
      </Link>

      <nav className="nav-links">
        <NavLink to="/">Browse items</NavLink>

        {user && (
          <>
            <NavLink to="/items/new">Post an item</NavLink>
            <NavLink to="/my-dashboard">
              My dashboard{noticeCount > 0 && <span className="notification-count">{noticeCount}</span>}
            </NavLink>
            {user.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
            <span className="welcome">Hi, {user.name}</span>
            <button className="button button-quiet" onClick={handleLogout}>Log out</button>
          </>
        )}

        {!user && (
          <>
            <NavLink to="/login">Log in</NavLink>
            <Link className="button button-primary" to="/register">Create account</Link>
          </>
        )}
      </nav>
    </header>
  );
}
