
import { useCallback, useEffect, useMemo, useState } from "react";
import "./Payments.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const METHODS = ["UPI", "Cash", "Bank Transfer"];
const STATUSES = ["Pending", "Paid", "Failed", "Refunded"];

const EMPTY_FORM = {
  customerName: "",
  customerEmail: "",
  customerId: "",
  bookingId: "",
  amount: "",
  method: "UPI",
  status: "Pending",
  notes: "",
};

function getAdminToken() {
  const keys = [
    "homgo_admin_token",
    "adminToken",
    "admin_token",
    "token",
    "accessToken",
    "access_token",
  ];

  for (const key of keys) {
    const token = localStorage.getItem(key);
    if (token) return token;
  }

  for (const key of keys) {
    const token = sessionStorage.getItem(key);
    if (token) return token;
  }

  return "";
}

async function apiRequest(path, options = {}) {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Admin token not found. Please log in again.");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message ||
        (response.status === 401
          ? "Admin authentication failed. Please log in again."
          : response.status === 403
            ? "You do not have permission to manage payments."
            : `Request failed (${response.status}).`)
    );
  }

  return data;
}

function getAmount(payment) {
  if (payment.amountRupees != null) {
    return Number(payment.amountRupees) || 0;
  }

  return (Number(payment.amount) || 0) / 100;
}

function currency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

function initials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "C"
  );
}

function statusClass(status = "") {
  return status.toLowerCase().replace(/\s+/g, "-");
}

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/payments/admin");
      const records = Array.isArray(data)
        ? data
        : data.payments || data.data || [];

      if (!Array.isArray(records)) {
        throw new Error("Unexpected payment data from the server.");
      }

      setPayments(records);
    } catch (err) {
      setError(err.message || "Unable to load payment records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  useEffect(() => {
    if (!showForm && !selectedPayment) return;

    function handleEscape(event) {
      if (event.key === "Escape" && !saving) {
        setShowForm(false);
        setSelectedPayment(null);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [showForm, selectedPayment, saving]);

  const filteredPayments = useMemo(() => {
    const term = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesStatus =
        statusFilter === "All" || payment.status === statusFilter;

      const text = [
        payment.paymentId,
        payment.customerName,
        payment.customerEmail,
        payment.bookingId,
        payment.method,
        payment.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesStatus && text.includes(term);
    });
  }, [payments, search, statusFilter]);

  const totals = useMemo(
    () =>
      payments.reduce(
        (result, payment) => {
          const amount = getAmount(payment);

          result.count += 1;

          if (payment.status === "Paid") {
            result.collected += amount;
            result.paidCount += 1;
          }

          if (payment.status === "Pending") {
            result.pending += amount;
            result.pendingCount += 1;
          }

          return result;
        },
        {
          count: 0,
          collected: 0,
          paidCount: 0,
          pending: 0,
          pendingCount: 0,
        }
      ),
    [payments]
  );

  function updateForm(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function openNewPayment() {
    setForm(EMPTY_FORM);
    setSelectedPayment(null);
    setError("");
    setNotice("");
    setShowForm(true);
  }

  function closeForm() {
    if (!saving) setShowForm(false);
  }

  async function handleCreatePayment(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        customerName: form.customerName.trim(),
        customerEmail: form.customerEmail.trim(),
        bookingId: form.bookingId.trim(),
        amount: Number(form.amount),
        method: form.method,
        status: form.status,
        notes: form.notes.trim(),
      };

      if (form.customerId.trim()) {
        payload.customerId = form.customerId.trim();
      }

      const data = await apiRequest("/payments/admin/manual", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setShowForm(false);
      setForm(EMPTY_FORM);
      setNotice(data.message || "Payment record saved successfully.");

      await fetchPayments();
    } catch (err) {
      setError(err.message || "Unable to save payment record.");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(payment, nextStatus) {
    if (!payment._id || payment.status === nextStatus) return;

    if (
      !window.confirm(
        `Change ${payment.paymentId || "this payment"} to "${nextStatus}"?`
      )
    ) {
      return;
    }

    setUpdatingId(payment._id);
    setError("");
    setNotice("");

    try {
      const data = await apiRequest(
        `/payments/admin/${payment._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      setNotice(data.message || "Payment status updated.");

      setSelectedPayment((current) =>
        current?._id === payment._id
          ? { ...current, status: nextStatus }
          : current
      );

      await fetchPayments();
    } catch (err) {
      setError(err.message || "Unable to update payment status.");
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <main className="payments-page">
      <header className="payments-header">
        <div>
          <p className="payments-eyebrow">HOMGO ADMINISTRATION</p>
          <h1>Payments</h1>
          <p className="payments-subtitle">
            Manage payment records, track collections, and review transactions.
          </p>
        </div>

        <button
          type="button"
          className="payment-primary-btn"
          onClick={openNewPayment}
        >
          <span aria-hidden="true">＋</span> New Payment
        </button>
      </header>

      {notice && (
        <div className="payment-alert payment-alert-success" role="status">
          <span>{notice}</span>
          <button onClick={() => setNotice("")} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="payment-alert payment-alert-error" role="alert">
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss error">
            ×
          </button>
        </div>
      )}

      <section className="payment-summary-grid">
        <article className="payment-summary-card">
          <div className="payment-summary-top">
            <span className="payment-summary-icon collected-icon">₹</span>
            <span className="payment-summary-label">Total collected</span>
          </div>
          <h2>{currency(totals.collected)}</h2>
          <p>{totals.paidCount} paid records</p>
        </article>

        <article className="payment-summary-card">
          <div className="payment-summary-top">
            <span className="payment-summary-icon pending-icon">◷</span>
            <span className="payment-summary-label">Pending amount</span>
          </div>
          <h2>{currency(totals.pending)}</h2>
          <p>{totals.pendingCount} pending records</p>
        </article>

        <article className="payment-summary-card">
          <div className="payment-summary-top">
            <span className="payment-summary-icon records-icon">▤</span>
            <span className="payment-summary-label">Total records</span>
          </div>
          <h2>{totals.count}</h2>
          <p>All recorded payments</p>
        </article>
      </section>

      <section className="payments-panel">
        <div className="payments-panel-heading">
          <div>
            <h2>Payment records</h2>
            <p>Review and manage recorded transactions.</p>
          </div>

          <button
            type="button"
            className="payment-refresh-btn"
            onClick={fetchPayments}
            disabled={loading}
          >
            ↻ <span>Refresh</span>
          </button>
        </div>

        <div className="payments-toolbar">
          <label className="payment-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search payment, customer or booking..."
              aria-label="Search payments"
            />
          </label>

          <select
            className="payment-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter payment status"
          >
            <option value="All">All statuses</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="payments-state">
            <span className="payment-loader" />
            <p>Loading payment records...</p>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="payments-state">
            <div className="payments-empty-icon">₹</div>
            <h3>
              {payments.length ? "No matching payments" : "No payments yet"}
            </h3>
            <p>
              {payments.length
                ? "Try a different search or status filter."
                : "Add a manual payment record to get started."}
            </p>
            {payments.length === 0 && (
              <button
                type="button"
                className="payment-primary-btn"
                onClick={openNewPayment}
              >
                ＋ Add payment
              </button>
            )}
          </div>
        ) : (
          <div className="payments-table-wrap">
            <table className="payments-table">
              <thead>
                <tr>
                  <th>Payment</th>
                  <th>Customer</th>
                  <th>Booking ID</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment._id || payment.paymentId}>
                    <td>
                      <div className="payment-id-cell">
                        <strong>{payment.paymentId || "—"}</strong>
                        <span>{formatDate(payment.createdAt)}</span>
                      </div>
                    </td>

                    <td>
                      <div className="payment-customer-cell">
                        <span className="payment-avatar">
                          {initials(payment.customerName)}
                        </span>
                        <div>
                          <strong>
                            {payment.customerName || "Unknown customer"}
                          </strong>
                          <span>{payment.customerEmail || "—"}</span>
                        </div>
                      </div>
                    </td>

                    <td>{payment.bookingId || "—"}</td>
                    <td className="payment-amount">
                      {currency(getAmount(payment))}
                    </td>
                    <td>
                      <span className="payment-method-label">
                        {payment.method || "—"}
                      </span>
                    </td>
                    <td>{formatDate(payment.paidAt || payment.createdAt)}</td>
                    <td>
                      <span
                        className={`payment-status-badge ${statusClass(
                          payment.status
                        )}`}
                      >
                        {payment.status || "Pending"}
                      </span>
                    </td>
                    <td>
                      <div className="payment-row-actions">
                        <button
                          type="button"
                          className="payment-view-btn"
                          onClick={() => setSelectedPayment(payment)}
                        >
                          View
                        </button>

                        <select
                          className="payment-status-select"
                          value={payment.status || "Pending"}
                          disabled={updatingId === payment._id}
                          onChange={(event) =>
                            handleStatusChange(payment, event.target.value)
                          }
                          aria-label="Update payment status"
                        >
                          {STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredPayments.length > 0 && (
          <div className="payments-table-footer">
            Showing {filteredPayments.length} of {payments.length} records
          </div>
        )}
      </section>

      {/* NEW PAYMENT MODAL */}
      {showForm && (
        <div
          className="payment-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            className="payment-modal payment-form-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-form-title"
          >
            <div className="payment-modal-header">
              <div className="payment-modal-heading-copy">
                <span className="payment-modal-icon">₹</span>
                <div>
                  <p className="payments-eyebrow">PAYMENT MANAGEMENT</p>
                  <h2 id="payment-form-title">Add payment record</h2>
                  <p>
                    Record a payment received or create a pending payment entry.
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="payment-modal-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form className="payment-entry-form" onSubmit={handleCreatePayment}>
              <div className="payment-form-section">
                <div className="payment-section-heading">
                  <span className="payment-section-number">01</span>
                  <div>
                    <h3>Customer information</h3>
                    <p>Enter the customer's contact details.</p>
                  </div>
                </div>

                <div className="payment-form-grid">
                  <label className="payment-field">
                    <span className="payment-field-label">
                      Customer name <span className="required-mark">*</span>
                    </span>
                    <input
                      name="customerName"
                      value={form.customerName}
                      onChange={updateForm}
                      placeholder="e.g. Rahul Sharma"
                      autoComplete="name"
                      required
                      maxLength={100}
                    />
                  </label>

                  <label className="payment-field">
                    <span className="payment-field-label">Email address</span>
                    <input
                      name="customerEmail"
                      type="email"
                      value={form.customerEmail}
                      onChange={updateForm}
                      placeholder="name@example.com"
                      autoComplete="email"
                    />
                  </label>

                  <label className="payment-field">
                    <span className="payment-field-label">
                      Customer ID <span className="optional-mark">Optional</span>
                    </span>
                    <input
                      name="customerId"
                      value={form.customerId}
                      onChange={updateForm}
                      placeholder="MongoDB customer ID"
                    />
                    <span className="payment-field-hint">
                      Link this record to an existing customer.
                    </span>
                  </label>

                  <label className="payment-field">
                    <span className="payment-field-label">
                      Booking ID <span className="optional-mark">Optional</span>
                    </span>
                    <input
                      name="bookingId"
                      value={form.bookingId}
                      onChange={updateForm}
                      placeholder="Enter booking reference"
                    />
                  </label>
                </div>
              </div>

              <div className="payment-form-section">
                <div className="payment-section-heading">
                  <span className="payment-section-number">02</span>
                  <div>
                    <h3>Payment information</h3>
                    <p>Specify the amount, method and current status.</p>
                  </div>
                </div>

                <div className="payment-form-grid">
                  <label className="payment-field">
                    <span className="payment-field-label">
                      Amount <span className="required-mark">*</span>
                    </span>
                    <div className="payment-amount-input">
                      <span>₹</span>
                      <input
                        name="amount"
                        type="number"
                        value={form.amount}
                        onChange={updateForm}
                        placeholder="0.00"
                        min="0.01"
                        step="0.01"
                        required
                      />
                      <span className="payment-currency-code">INR</span>
                    </div>
                    <span className="payment-field-hint">
                      Enter the amount in Indian rupees.
                    </span>
                  </label>

                  <label className="payment-field">
                    <span className="payment-field-label">
                      Payment method <span className="required-mark">*</span>
                    </span>
                    <select
                      name="method"
                      value={form.method}
                      onChange={updateForm}
                      required
                    >
                      {METHODS.map((method) => (
                        <option key={method} value={method}>
                          {method}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="payment-field">
                    <span className="payment-field-label">
                      Payment status <span className="required-mark">*</span>
                    </span>
                    <select
                      name="status"
                      value={form.status}
                      onChange={updateForm}
                      required
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                    </select>
                    <span className="payment-field-hint">
                      Confirm receipt before marking as paid.
                    </span>
                  </label>
                </div>

                <div className="payment-status-note">
                  <span className="payment-status-note-icon">i</span>
                  <p>
                    This creates a manual record only. It does not collect
                    money or process an online transaction.
                  </p>
                </div>
              </div>

              <div className="payment-form-section payment-notes-section">
                <div className="payment-section-heading">
                  <span className="payment-section-number">03</span>
                  <div>
                    <h3>Additional notes</h3>
                    <p>Add a reference or any useful details.</p>
                  </div>
                </div>

                <label className="payment-field">
                  <span className="payment-field-label">
                    Notes <span className="optional-mark">Optional</span>
                  </span>
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={updateForm}
                    placeholder="Add a payment reference, receipt number or other notes..."
                    rows={3}
                    maxLength={1000}
                  />
                  <span className="payment-field-hint">
                    {form.notes.length}/1000 characters
                  </span>
                </label>
              </div>

              <footer className="payment-modal-footer">
                <p>
                  <span className="required-mark">*</span> Required fields
                </p>
                <div className="payment-modal-actions">
                  <button
                    type="button"
                    className="payment-secondary-btn"
                    onClick={closeForm}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="payment-primary-btn"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <span className="payment-button-spinner" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <span aria-hidden="true">✓</span> Save payment
                      </>
                    )}
                  </button>
                </div>
              </footer>
            </form>
          </section>
        </div>
      )}

      {/* PAYMENT DETAILS MODAL */}
      {selectedPayment && (
        <div
          className="payment-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedPayment(null);
            }
          }}
        >
          <section
            className="payment-modal payment-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-details-title"
          >
            <div className="payment-modal-header">
              <div>
                <p className="payments-eyebrow">PAYMENT DETAILS</p>
                <h2 id="payment-details-title">
                  {selectedPayment.paymentId || "Payment record"}
                </h2>
                <p>Review the recorded transaction.</p>
              </div>
              <button
                type="button"
                className="payment-modal-close"
                onClick={() => setSelectedPayment(null)}
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <div className="payment-details-amount">
              <span>Recorded amount</span>
              <strong>{currency(getAmount(selectedPayment))}</strong>
              <span
                className={`payment-status-badge ${statusClass(
                  selectedPayment.status
                )}`}
              >
                {selectedPayment.status || "Pending"}
              </span>
            </div>

            <div className="payment-details-grid">
              <div>
                <span>Customer</span>
                <strong>{selectedPayment.customerName || "—"}</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>{selectedPayment.customerEmail || "—"}</strong>
              </div>
              <div>
                <span>Booking ID</span>
                <strong>{selectedPayment.bookingId || "—"}</strong>
              </div>
              <div>
                <span>Payment method</span>
                <strong>{selectedPayment.method || "—"}</strong>
              </div>
              <div>
                <span>Created on</span>
                <strong>{formatDate(selectedPayment.createdAt)}</strong>
              </div>
              <div>
                <span>Paid on</span>
                <strong>{formatDate(selectedPayment.paidAt)}</strong>
              </div>
              <div className="payment-detail-full">
                <span>Notes</span>
                <strong>{selectedPayment.notes || "No notes added."}</strong>
              </div>
            </div>

            <footer className="payment-modal-footer">
              <p>Update the recorded payment status.</p>
              <div className="payment-modal-actions">
                <button
                  type="button"
                  className="payment-secondary-btn"
                  onClick={() => setSelectedPayment(null)}
                >
                  Close
                </button>
                <select
                  className="payment-detail-status"
                  value={selectedPayment.status || "Pending"}
                  disabled={updatingId === selectedPayment._id}
                  onChange={(event) =>
                    handleStatusChange(selectedPayment, event.target.value)
                  }
                  aria-label="Update payment status"
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}
