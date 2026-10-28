
import { useCallback, useEffect, useMemo, useState } from "react";
import "./CustomerSupport.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const FAQS = [
  {
    category: "Bookings",
    question: "How do I book a service with HomGo?",
    answer:
      "Visit the Services page, choose your required service, and follow the booking instructions. You can check your booking details in My Bookings after signing in.",
  },
  {
    category: "Bookings",
    question: "Where can I check my booking status?",
    answer:
      "Sign in to HomGo, open your account menu, and select My Bookings to review your available booking details and status.",
  },
  {
    category: "Bookings",
    question: "How can I reschedule an inspection?",
    answer:
      "Open My Inspections and check the options available for your inspection. If rescheduling is unavailable, raise a support ticket with your inspection details.",
  },
  {
    category: "Payments",
    question: "What should I do if my payment fails?",
    answer:
      "Check your payment status before trying again. If money was deducted but the payment is not reflected, raise a support ticket and include your booking reference and transaction details. Never share your OTP or password.",
  },
  {
    category: "Cancellation & Refunds",
    question: "How can I request a cancellation?",
    answer:
      "Check the options available for your booking. If you cannot cancel it through your account, raise a ticket and include the booking reference. Any cancellation or refund will be handled according to the applicable HomGo policy.",
  },
  {
    category: "Cancellation & Refunds",
    question: "When will I receive my refund?",
    answer:
      "Refund eligibility and processing times depend on the applicable policy and payment method. Submit a ticket with your booking reference if you need an update.",
  },
  {
    category: "Inspections",
    question: "How can I view my inspection details?",
    answer:
      "Sign in and open My Inspections from your account menu to review your inspection information.",
  },
  {
    category: "Painters",
    question: "Where can I view my assigned painter?",
    answer:
      "Open My Painters from your HomGo account. If your assignment is missing or looks incorrect, raise a support ticket.",
  },
  {
    category: "Account",
    question: "How do I update my profile or address?",
    answer:
      "Open your profile from the account menu and use the available editing options. If you cannot save a change, submit a support ticket.",
  },
  {
    category: "Support",
    question: "How do I track my support ticket?",
    answer:
      "After signing in, open Help & Support and view My Support Tickets. Each ticket displays its reference number, status, and latest available details.",
  },
  {
    category: "Support",
    question: "What information should I include in a ticket?",
    answer:
      "Choose the closest category, write a clear description of the issue, and include a booking reference when relevant. Do not include passwords, OTPs, or full payment-card details.",
  },
];

const CATEGORIES = [
  "Booking",
  "Payment",
  "Cancellation",
  "Refund",
  "Inspection",
  "Painter",
  "Account",
  "Complaint",
  "Other",
];

function readCustomerToken() {
  return (
    localStorage.getItem("customerToken") ||
    sessionStorage.getItem("customerToken")
  );
}

async function supportRequest(path, options = {}) {
  const token = readCustomerToken();

  if (!token) {
    throw new Error("Your session has expired. Please log in again.");
  }

  const response = await fetch(`${API_BASE_URL}/support${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Something went wrong. Please try again.");
  }

  return data;
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function statusClass(status) {
  return String(status || "Open")
    .toLowerCase()
    .replace(/\s+/g, "-");
}

export default function CustomerSupport() {
  const [activeTab, setActiveTab] = useState("faq");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [expandedFaq, setExpandedFaq] = useState(null);

  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [ticketError, setTicketError] = useState("");
  const [ticketNotice, setTicketNotice] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    category: "Other",
    subject: "",
    description: "",
    bookingId: "",
  });

  const filteredFaqs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return FAQS.filter((faq) => {
      const categoryMatches =
        activeCategory === "All" || faq.category === activeCategory;

      const queryMatches =
        !query ||
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query) ||
        faq.category.toLowerCase().includes(query);

      return categoryMatches && queryMatches;
    });
  }, [search, activeCategory]);

  const loadTickets = useCallback(async () => {
    setLoadingTickets(true);
    setTicketError("");

    try {
      const data = await supportRequest("/tickets/my");
      setTickets(Array.isArray(data.tickets) ? data.tickets : []);
    } catch (error) {
      setTicketError(error.message || "Unable to load tickets.");
    } finally {
      setLoadingTickets(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const submitTicket = async (event) => {
    event.preventDefault();
    setTicketNotice("");
    setTicketError("");

    if (form.subject.trim().length < 3) {
      setTicketError("Subject must contain at least 3 characters.");
      return;
    }

    if (form.description.trim().length < 10) {
      setTicketError("Please describe your problem in at least 10 characters.");
      return;
    }

    if (form.bookingId.trim() && !/^[a-f\d]{24}$/i.test(form.bookingId.trim())) {
      setTicketError("Enter a valid 24-character booking ID or leave it blank.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        category: form.category,
        subject: form.subject.trim(),
        description: form.description.trim(),
      };

      if (form.bookingId.trim()) {
        payload.bookingId = form.bookingId.trim();
      }

      const data = await supportRequest("/tickets", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setTicketNotice(
        `Ticket submitted successfully. Reference: ${
          data.ticket?.ticketNumber || "created"
        }`
      );

      setForm({
        category: "Other",
        subject: "",
        description: "",
        bookingId: "",
      });

      await loadTickets();
      setActiveTab("tickets");
    } catch (error) {
      setTicketError(error.message || "Unable to submit your ticket.");
    } finally {
      setSubmitting(false);
    }
  };

  const openTickets = () => {
    setActiveTab("tickets");
    setTicketNotice("");
    setTicketError("");
    loadTickets();
  };

  return (
    <main className="support-page">
      <section className="support-hero">
        <div className="support-hero-content">
          <span className="support-eyebrow">
            HOMGO CUSTOMER CARE
          </span>

          <h1>How can we help you?</h1>

          <p>
            Find answers to common questions or tell us about a problem.
            We're here to help you navigate your HomGo experience.
          </p>

          <label className="support-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search questions, bookings, payments..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setActiveTab("faq");
              }}
              aria-label="Search frequently asked questions"
            />
          </label>
        </div>

        <div className="support-hero-decoration" aria-hidden="true">
          <span>?</span>
        </div>
      </section>

      <section className="support-shortcuts" aria-label="Support options">
        <button
          type="button"
          className={`support-shortcut ${activeTab === "faq" ? "selected" : ""}`}
          onClick={() => setActiveTab("faq")}
        >
          <span className="support-shortcut-icon">?</span>
          <span>
            <strong>FAQs</strong>
            <small>Find quick answers</small>
          </span>
        </button>

        <button
          type="button"
          className={`support-shortcut ${activeTab === "raise" ? "selected" : ""}`}
          onClick={() => {
            setActiveTab("raise");
            setTicketError("");
            setTicketNotice("");
          }}
        >
          <span className="support-shortcut-icon">＋</span>
          <span>
            <strong>Raise a Ticket</strong>
            <small>Tell us your problem</small>
          </span>
        </button>

        <button
          type="button"
          className={`support-shortcut ${activeTab === "tickets" ? "selected" : ""}`}
          onClick={openTickets}
        >
          <span className="support-shortcut-icon">▤</span>
          <span>
            <strong>My Tickets</strong>
            <small>Track your requests</small>
          </span>
        </button>
      </section>

      <section className="support-main">
        <div className="support-section-heading">
          <div>
            <span className="support-section-kicker">SUPPORT CENTER</span>
            <h2>
              {activeTab === "faq" && "Frequently Asked Questions"}
              {activeTab === "raise" && "Tell us how we can help"}
              {activeTab === "tickets" && "My Support Tickets"}
            </h2>
          </div>

          {activeTab === "faq" && (
            <span className="support-result-count">
              {filteredFaqs.length} {filteredFaqs.length === 1 ? "answer" : "answers"}
            </span>
          )}
        </div>

        {ticketNotice && (
          <div className="support-alert support-alert-success" role="status">
            {ticketNotice}
          </div>
        )}

        {ticketError && (
          <div className="support-alert support-alert-error" role="alert">
            {ticketError}
          </div>
        )}

        {activeTab === "faq" && (
          <>
            <div className="support-faq-categories">
              {["All", ...new Set(FAQS.map((faq) => faq.category))].map(
                (category) => (
                  <button
                    type="button"
                    key={category}
                    className={activeCategory === category ? "active" : ""}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                )
              )}
            </div>

            <div className="support-faq-list">
              {filteredFaqs.map((faq, index) => {
                const isExpanded = expandedFaq === faq.question;

                return (
                  <article
                    className={`support-faq-item ${isExpanded ? "expanded" : ""}`}
                    key={faq.question}
                  >
                    <button
                      type="button"
                      className="support-faq-question"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedFaq(isExpanded ? null : faq.question)
                      }
                    >
                      <span className="support-faq-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="support-faq-question-text">
                        <small>{faq.category}</small>
                        <strong>{faq.question}</strong>
                      </span>

                      <span className="support-faq-toggle">
                        {isExpanded ? "−" : "+"}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="support-faq-answer">
                        <p>{faq.answer}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab("raise");
                            setForm((previous) => ({
                              ...previous,
                              category:
                                CATEGORIES.find(
                                  (item) => item.toLowerCase() === faq.category.toLowerCase()
                                ) || "Other",
                              subject: faq.question,
                            }));
                          }}
                        >
                          Still need help? Raise a ticket
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}

              {filteredFaqs.length === 0 && (
                <div className="support-empty-state">
                  <span>⌕</span>
                  <h3>No matching questions</h3>
                  <p>
                    Try another search or raise a ticket so your problem can
                    be reviewed.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("raise");
                      setForm((previous) => ({
                        ...previous,
                        subject: search.trim(),
                      }));
                    }}
                  >
                    Raise a Ticket
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "raise" && (
          <form className="support-ticket-form" onSubmit={submitTicket}>
            <div className="support-form-intro">
              <span className="support-form-icon">✦</span>
              <div>
                <h3>Submit a support request</h3>
                <p>
                  Explain what happened. Please don't include passwords,
                  OTPs, or full payment-card details.
                </p>
              </div>
            </div>

            <div className="support-form-grid">
              <label className="support-field">
                <span>Issue category *</span>
                <select
                  name="category"
                  value={form.category}
                  onChange={updateForm}
                  required
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label className="support-field">
                <span>Booking ID (optional)</span>
                <input
                  name="bookingId"
                  value={form.bookingId}
                  onChange={updateForm}
                  placeholder="Paste your booking ID"
                  maxLength={24}
                />
              </label>
            </div>

            <label className="support-field">
              <span>Subject *</span>
              <input
                name="subject"
                value={form.subject}
                onChange={updateForm}
                placeholder="Briefly describe your issue"
                minLength={3}
                maxLength={150}
                required
              />
            </label>

            <label className="support-field">
              <span>Describe your problem *</span>
              <textarea
                name="description"
                value={form.description}
                onChange={updateForm}
                placeholder="Tell us what happened and what help you need..."
                minLength={10}
                maxLength={5000}
                rows={7}
                required
              />
              <small>{form.description.length}/5000 characters</small>
            </label>

            <div className="support-form-footer">
              <p>
                Your request will be associated with your HomGo account.
              </p>

              <button
                type="submit"
                className="support-primary-button"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Ticket"}
                {!submitting && <span aria-hidden="true">→</span>}
              </button>
            </div>
          </form>
        )}

        {activeTab === "tickets" && (
          <div className="support-ticket-list">
            <div className="support-ticket-list-header">
              <p>Requests submitted from your account</p>
              <button
                type="button"
                className="support-refresh-button"
                onClick={loadTickets}
                disabled={loadingTickets}
              >
                {loadingTickets ? "Refreshing..." : "↻ Refresh"}
              </button>
            </div>

            {loadingTickets ? (
              <div className="support-loading">
                <span className="support-spinner" />
                Loading your tickets...
              </div>
            ) : ticketError ? (
              <div className="support-empty-state">
                <h3>Couldn't load your tickets</h3>
                <p>{ticketError}</p>
                <button type="button" onClick={loadTickets}>
                  Try Again
                </button>
              </div>
            ) : tickets.length === 0 ? (
              <div className="support-empty-state">
                <span>▤</span>
                <h3>No support tickets yet</h3>
                <p>
                  If you have a problem, submit a ticket here and it will
                  appear in this section.
                </p>
                <button type="button" onClick={() => setActiveTab("raise")}>
                  Raise Your First Ticket
                </button>
              </div>
            ) : (
              tickets.map((ticket) => (
                <article className="support-ticket-card" key={ticket._id}>
                  <div className="support-ticket-card-top">
                    <span className="support-ticket-reference">
                      {ticket.ticketNumber || `Ticket ${ticket._id?.slice(-8)}`}
                    </span>
                    <span
                      className={`support-status support-status-${statusClass(ticket.status)}`}
                    >
                      {ticket.status || "Open"}
                    </span>
                  </div>

                  <h3>{ticket.subject}</h3>
                  <p>{ticket.description}</p>

                  <div className="support-ticket-meta">
                    <span>{ticket.category}</span>
                    <span>Submitted {formatDate(ticket.createdAt)}</span>
                  </div>

                  {Array.isArray(ticket.replies) && ticket.replies.length > 0 && (
                    <details className="support-ticket-replies">
                      <summary>
                        View support replies ({ticket.replies.length})
                      </summary>
                      {ticket.replies.map((reply) => (
                        <div className="support-reply" key={reply._id}>
                          <strong>
                            {reply.sender === "admin" ? "HomGo Support" : "You"}
                          </strong>
                          <p>{reply.message}</p>
                          <small>{formatDate(reply.createdAt)}</small>
                        </div>
                      ))}
                    </details>
                  )}
                </article>
              ))
            )}
          </div>
        )}
      </section>

      <section className="support-contact-section">
        <div className="support-contact-heading">
          <span className="support-section-kicker">NEED MORE HELP?</span>
          <h2>We're working to make support easier.</h2>
          <p>
            Our official email and phone contact details will be added here
            when they are available.
          </p>
        </div>

        <div className="support-contact-grid">
          <article className="support-contact-card">
            <span className="support-contact-icon">✉</span>
            <h3>Email Support</h3>
            <p>
              Official email support details are not available yet.
              You can raise a ticket in the meantime.
            </p>
            <button
              type="button"
              disabled
              className="support-disabled-button"
            >
              Coming Soon
            </button>
          </article>

          <article className="support-contact-card">
            <span className="support-contact-icon">☎</span>
            <h3>Phone Support</h3>
            <p>
              Our official customer-care number will be displayed here
              once it is available.
            </p>
            <button
              type="button"
              disabled
              className="support-disabled-button"
            >
              Coming Soon
            </button>
          </article>
        </div>
      </section>

      <footer className="support-footer-note">
        <span aria-hidden="true">✦</span>
        HomGo Support Center
        <span>•</span>
        We're here to help you find your way forward.
      </footer>
    </main>
  );
}
