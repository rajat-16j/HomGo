
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import API_URL from "../../config/api";

export default function PainterLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/painters/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Painter login failed.");
      }

      localStorage.removeItem("customerToken");
      localStorage.removeItem("customerLoggedIn");
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminRole");
      localStorage.removeItem("adminLoggedIn");

      localStorage.setItem("painterToken", data.token);
      localStorage.setItem("painterRole", "painter");
      localStorage.setItem("painterId", data.painter.id);
      localStorage.setItem("painterName", data.painter.name);
      localStorage.setItem("painterEmail", data.painter.email);

      navigate("/painter/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h1 style={styles.title}>Painter Login</h1>
        <p style={styles.subtitle}>
          Sign in to view your assigned jobs.
        </p>

        {error && <div style={styles.error}>{error}</div>}

        <label style={styles.label}>Email address</label>
        <input
          style={styles.input}
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Enter your registered email"
          autoComplete="email"
          required
        />

        <label style={styles.label}>Password</label>
        <input
          style={styles.input}
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? "Signing in..." : "Login as Painter"}
        </button>

        <p style={styles.footer}>
          New painter? <Link to="/painter/register">Register here</Link>
        </p>
        <p style={styles.footer}>
          Customer or admin? <Link to="/login">Go to login</Link>
        </p>
      </form>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "75vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "32px 16px",
    background: "#f5f7fb",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    background: "#fff",
    padding: "32px",
    borderRadius: "14px",
    boxShadow: "0 8px 28px rgba(0,0,0,0.08)",
  },
  title: { margin: "0 0 8px", color: "#020617" },
  subtitle: { color: "#64748b", marginBottom: "24px" },
  label: {
    display: "block",
    margin: "16px 0 7px",
    fontWeight: 600,
    color: "#334155",
  },
  input: {
    boxSizing: "border-box",
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "15px",
  },
  button: {
    width: "100%",
    marginTop: "22px",
    padding: "13px",
    border: 0,
    borderRadius: "8px",
    background: "#dc2626",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
  error: {
    padding: "10px",
    borderRadius: "8px",
    background: "#fee2e2",
    color: "#b91c1c",
    fontSize: "14px",
  },
  footer: { marginTop: "18px", fontSize: "14px", textAlign: "center" },
};
