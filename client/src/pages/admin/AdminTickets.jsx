
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaSearch,
  FaSyncAlt,
  FaTicketAlt,
  FaTimes,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaCalendarAlt,
  FaReply,
  FaExclamationCircle,
} from "react-icons/fa";
import "./AdminTickets.css";

const API =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const STATUSES = ["All", "Open", "In Progress", "Resolved", "Closed"];

function getAdminToken() {
  return (
    localStorage.getItem("adminToken") ||
    sessionStorage.getItem("adminToken")
  );
}

async function adminRequest(path, options = {}) {
  const token = getAdminToken();

  if (!token) {
    throw new Error("Admin session not found. Please log in again.");
  }

  const response = await fetch(`${API}/support${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "The request could not be completed.");
  }

  return data;
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getCustomerName(customer) {
  if (!customer) return "Customer unavailable";

  return customer.name || customer.fullName || "Customer";
}

function StatusBadge({ status }) {
  const value = status || "Open";
  const className = value.toLowerCase().replace(/\s+/g, "-");

  return (
    <span className={`at-status at-status-${className}`}>
      {value}
    </span>
  );
}

export default function AdminTickets() {
  const [tickets, setTickets] = useState([]);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadTickets = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);

    setError("");

    try {
      const data = await adminRequest("/tickets");

      const list = Array.isArray(data.tickets) ? data.tickets : [];
      setTickets(list);

      setSelectedTicketId((currentId) => {
        if (currentId && list.some((ticket) => ticket._id === currentId)) {
          return currentId;
        }

        return currentId ? null : currentId;
      });
    } catch (err) {
      setError(err.message || "Unable to load support tickets.");
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const filteredTickets = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const customer = ticket.customer || {};

      const matchesStatus =
        statusFilter === "All" || ticket.status === statusFilter;

      const searchableText = [
        ticket.ticketNumber,
        ticket.subject,
        ticket.description,
        ticket.category,
        ticket.status,
        customer.name,
        customer.fullName,
        customer.email,
        customer.phone,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesStatus && (!query || searchableText.includes(query));
    });
  }, [tickets, search, statusFilter]);

  const selectedTicket = tickets.find(
    (ticket) => ticket._id === selectedTicketId
  );

  const counts = useMemo(() => {
    return {
      total: tickets.length,
      open: tickets.filter((ticket) => ticket.status === "Open").length,
      progress: tickets.filter(
        (ticket) => ticket.status === "In Progress"
      ).length,
      resolved: tickets.filter(
        (ticket) =>
          ticket.status === "Resolved" || ticket.status === "Closed"
      ).length,
    };
  }, [tickets]);

  async function updateStatus(nextStatus) {
    if (!selectedTicket || nextStatus === selectedTicket.status) return;

    setUpdatingStatus(true);
    setError("");
    setNotice("");

    try {
      const data = await adminRequest(
        `/tickets/${selectedTicket._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      setTickets((previous) =>
        previous.map((ticket) =>
          ticket._id === selectedTicket._id
            ? { ...ticket, ...data.ticket }
            : ticket
        )
      );

      setNotice(`Ticket status changed to ${nextStatus}.`);
    } catch (err) {
      setError(err.message || "Unable to update ticket status.");
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function sendReply(event) {
    event.preventDefault();

    if (!selectedTicket) return;

    const message = reply.trim();

    if (!message) {
      setError("Enter a reply before sending.");
      return;
    }

    if (message.length > 5000) {
      setError("Your reply cannot exceed 5000 characters.");
      return;
    }

    setSendingReply(true);
    setError("");
    setNotice("");

    try {
      const data = await adminRequest(
        `/tickets/${selectedTicket._id}/replies`,
        {
          method: "POST",
          body: JSON.stringify({ message }),
        }
      );

      setTickets((previous) =>
        previous.map((ticket) =>
          ticket._id === selectedTicket._id
            ? { ...ticket, ...data.ticket }
            : ticket
        )
      );

      setReply("");
      setNotice("Your reply has been added to the ticket.");
    } catch (err) {
      setError(err.message || "Unable to send reply.");
    } finally {
      setSendingReply(false);
    }
  }

  return (
    <main className="admin-tickets-page">
      <header className="at-header">
        <div>
          <span className="at-eyebrow">CUSTOMER SUPPORT</span>
          <h1>Support Tickets</h1>
          <p>
            Review customer issues, manage ticket status, and respond to requests.
          </p>
        </div>

        <button
          type="button"
          className="at-refresh"
          onClick={() => loadTickets()}
          disabled={loading}
        >
          <FaSyncAlt className={loading ? "at-spinning" : ""} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </header>

      {error && (
        <div className="at-alert at-alert-error" role="alert">
          <FaExclamationCircle />
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
            <FaTimes />
          </button>
        </div>
      )}

      {notice && (
        <div className="at-alert at-alert-success" role="status">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss message">
            <FaTimes />
          </button>
        </div>
      )}

      <section className="at-stats">
        <article className="at-stat-card">
          <span className="at-stat-icon"><FaTicketAlt /></span>
          <div><small>Total tickets</small><strong>{counts.total}</strong></div>
        </article>

        <article className="at-stat-card">
          <span className="at-stat-icon at-icon-open"><FaExclamationCircle /></span>
          <div><small>Open</small><strong>{counts.open}</strong></div>
        </article>

        <article className="at-stat-card">
          <span className="at-stat-icon at-icon-progress"><FaSyncAlt /></span>
          <div><small>In progress</small><strong>{counts.progress}</strong></div>
        </article>

        <article className="at-stat-card">
          <span className="at-stat-icon at-icon-resolved"><FaReply /></span>
          <div><small>Resolved / Closed</small><strong>{counts.resolved}</strong></div>
        </article>
      </section>

      <section className="at-workspace">
        <div className="at-ticket-list-panel">
          <div className="at-list-heading">
            <div>
              <h2>All tickets</h2>
              <span>{filteredTickets.length} matching requests</span>
            </div>
          </div>

          <div className="at-search-box">
            <FaSearch />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search ID, subject, or customer..."
              aria-label="Search support tickets"
            />
          </div>

          <div className="at-filter-row">
            <label htmlFor="at-status-filter">Status</label>
            <select
              id="at-status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          <div className="at-ticket-list">
            {loading ? (
              <div className="at-list-empty">Loading tickets...</div>
            ) : filteredTickets.length === 0 ? (
              <div className="at-list-empty">
                <FaTicketAlt />
                <strong>No tickets found</strong>
                <span>Try another search or status filter.</span>
              </div>
            ) : (
              filteredTickets.map((ticket) => (
                <button
                  type="button"
                  key={ticket._id}
                  className={`at-ticket-row ${
                    selectedTicketId === ticket._id ? "selected" : ""
                  }`}
                  onClick={() => {
                    setSelectedTicketId(ticket._id);
                    setReply("");
                    setError("");
                    setNotice("");
                  }}
                >
                  <div className="at-row-top">
                    <span className="at-ticket-number">
                      {ticket.ticketNumber || ticket._id}
                    </span>
                    <StatusBadge status={ticket.status} />
                  </div>

                  <strong className="at-row-subject">{ticket.subject}</strong>
                  <span className="at-row-customer">
                    {getCustomerName(ticket.customer)}
                  </span>

                  <div className="at-row-bottom">
                    <span>{ticket.category}</span>
                    <span>{formatDate(ticket.createdAt)}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        <section className="at-detail-panel">
          {!selectedTicket ? (
            <div className="at-detail-empty">
              <span><FaTicketAlt /></span>
              <h2>Select a ticket</h2>
              <p>Choose a request from the list to view details and respond.</p>
            </div>
          ) : (
            <>
              <div className="at-detail-header">
                <div>
                  <span className="at-eyebrow">TICKET DETAILS</span>
                  <h2>{selectedTicket.subject}</h2>
                  <p>
                    {selectedTicket.ticketNumber || selectedTicket._id}
                    {" · "}
                    {formatDate(selectedTicket.createdAt)}
                  </p>
                </div>

                <button
                  type="button"
                  className="at-close-detail"
                  onClick={() => setSelectedTicketId(null)}
                  aria-label="Close ticket details"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="at-detail-status">
                <label htmlFor="at-ticket-status">Update status</label>
                <select
                  id="at-ticket-status"
                  value={selectedTicket.status || "Open"}
                  onChange={(event) => updateStatus(event.target.value)}
                  disabled={updatingStatus}
                >
                  {STATUSES.filter((status) => status !== "All").map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
                {updatingStatus && <small>Saving status...</small>}
              </div>

              <div className="at-customer-card">
                <h3><FaUser /> Customer information</h3>
                <div className="at-customer-line">
                  <span>Name</span>
                  <strong>{getCustomerName(selectedTicket.customer)}</strong>
                </div>
                <div className="at-customer-line">
                  <span><FaEnvelope /> Email</span>
                  {selectedTicket.customer?.email ? (
                    <a href={`mailto:${selectedTicket.customer.email}`}>
                      {selectedTicket.customer.email}
                    </a>
                  ) : <strong>Not provided</strong>}
                </div>
                <div className="at-customer-line">
                  <span><FaPhone /> Phone</span>
                  {selectedTicket.customer?.phone ? (
                    <a href={`tel:${selectedTicket.customer.phone}`}>
                      {selectedTicket.customer.phone}
                    </a>
                  ) : <strong>Not provided</strong>}
                </div>
              </div>

              <div className="at-issue-card">
                <div className="at-issue-meta">
                  <span className="at-category-pill">{selectedTicket.category}</span>
                  {selectedTicket.bookingId && (
                    <span className="at-booking-reference">
                      Booking: {typeof selectedTicket.bookingId === "object"
                        ? selectedTicket.bookingId._id
                        : selectedTicket.bookingId}
                    </span>
                  )}
                </div>
                <h3>Customer's description</h3>
                <p>{selectedTicket.description}</p>
              </div>

              <div className="at-conversation">
                <h3>Conversation</h3>

                <div className="at-replies">
                  <article className="at-message at-customer-message">
                    <div className="at-message-heading">
                      <strong>{getCustomerName(selectedTicket.customer)}</strong>
                      <time>{formatDate(selectedTicket.createdAt)}</time>
                    </div>
                    <p>{selectedTicket.description}</p>
                  </article>

                  {(selectedTicket.replies || []).map((item) => (
                    <article
                      className={`at-message ${
                        item.sender === "admin"
                          ? "at-admin-message"
                          : "at-customer-message"
                      }`}
                      key={item._id || `${item.createdAt}-${item.message}`}
                    >
                      <div className="at-message-heading">
                        <strong>
                          {item.sender === "admin" ? "HomGo Support" : getCustomerName(selectedTicket.customer)}
                        </strong>
                        <time>{formatDate(item.createdAt)}</time>
                      </div>
                      <p>{item.message}</p>
                    </article>
                  ))}
                </div>

                <form className="at-reply-form" onSubmit={sendReply}>
                  <label htmlFor="at-reply">Write a reply</label>
                  <textarea
                    id="at-reply"
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    placeholder="Write a helpful response to the customer..."
                    rows={4}
                    maxLength={5000}
                    required
                  />
                  <div className="at-reply-footer">
                    <small>{reply.length}/5000 characters</small>
                    <button type="submit" disabled={sendingReply || !reply.trim()}>
                      <FaReply />
                      {sendingReply ? "Sending..." : "Send Reply"}
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}
        </section>
      </section>
    </main>
  );
}
