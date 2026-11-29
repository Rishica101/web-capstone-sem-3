import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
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
      await register(form.name, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-card">
      <p className="eyebrow">Join your campus</p>
      <h1>Create your account</h1>
      <p className="muted">
        Sign up to report lost items or help someone find theirs.
      </p>

      <form onSubmit={handleSubmit} className="form-stack">
        <label>
          Full name
          <input
            type="text"
            name="name"
            autoComplete="name"
            minLength={2}
            maxLength={60}
            value={form.name}
            onChange={update}
            required
          />
        </label>

        <label>
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={form.email}
            onChange={update}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            minLength={8}
            value={form.password}
            onChange={update}
            required
          />
          <small>Use at least 8 characters.</small>
        </label>

        {error && <p className="error-message">{error}</p>}

        <button className="button button-primary" disabled={busy}>
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="auth-footer">
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}

