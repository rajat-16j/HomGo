
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_URL from "../../config/api";

const API = API_URL;

const initialForm = {
  name: "",
  phone: "",
  email: "",
  password: "",
  address: "",
  specialization: "",
};

export default function PainterRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      setError("Enter a valid 10-digit Indian phone number.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/painters/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim().toLowerCase(),
          address: form.address.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage(
        data.message ||
          "Registration submitted. Please wait for admin approval."
      );
      setForm(initialForm);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h1 style={styles.title}>Painter Registration</h1>
        <p style={styles.subtitle}>
          Create your painter account. Admin approval is required before login.
        </p>

        {error && <div style={styles.error}>{error}</div>}
        {message && (
          <div style={styles.success}>
            {message}
            <div style={{ marginTop: 12 }}>
              <button
                type="button"
                style={styles.secondaryButton}
                onClick={() => navigate("/painter/login")}
              >
                Go to Painter Login
              </button>
            </div>
          </div>
        )}

        <label style={styles.label}>Full name</label>
        <input
          style={styles.input}
          name="name"
          value={form.name}
          onChange={handleChange}
          minLength={3}
          autoComplete="name"
          required
        />

        <label style={styles.label}>Phone number</label>
        <input
          style={styles.input}
          name="phone"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          value={form.phone}
          onChange={handleChange}
          placeholder="10-digit mobile number"
          autoComplete="tel"
          required
        />

        <label style={styles.label}>Email address</label>
        <input
          style={styles.input}
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          required
        />

        <label style={styles.label}>Password</label>
        <input
          style={styles.input}
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          minLength={6}
          autoComplete="new-password"
          required
        />

        <label style={styles.label}>Address</label>
        <textarea
          style={styles.input}
          name="address"
          value={form.address}
          onChange={handleChange}
          rows={3}
          required
        />

        <label style={styles.label}>Specialization (optional)</label>
        <input
          style={styles.input}
          name="specialization"
          value={form.specialization}
          onChange={handleChange}
          placeholder="e.g. Interior painting"
        />

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? "Submitting..." : "Register as Painter"}
        </button>

        <p style={styles.footer}>
          Already registered? <Link to="/painter/login">Painter Login</Link>
        </p>
      </form>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "75vh",
    display: "flex",
    justifyContent: "center",
    padding: "32px 16px",
    background: "#f5f7fb",
  },
  card: {
    width: "100%",
    maxWidth: "480px",
    alignSelf: "flex-start",
    background: "#fff",
    padding: "30px",
    borderRadius: "14px",
    boxShadow: "0 8px 28px rgba(0,0,0,0.08)",
  },
  title: { margin: "0 0 8px", color: "#020617" },
  subtitle: { color: "#64748b", lineHeight: 1.5 },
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
    fontFamily: "inherit",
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
  secondaryButton: {
    padding: "9px 12px",
    border: 0,
    borderRadius: "6px",
    background: "#166534",
    color: "#fff",
    cursor: "pointer",
  },
  error: {
    padding: "10px",
    borderRadius: "8px",
    background: "#fee2e2",
    color: "#b91c1c",
  },
  success: {
    padding: "12px",
    borderRadius: "8px",
    background: "#dcfce7",
    color: "#166534",
  },
  footer: { marginTop: "18px", textAlign: "center", fontSize: "14px" },
};
