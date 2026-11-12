
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import "./MyBookings.css";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const FILTERS = [
  "All",
  "Pending",
  "Confirmed",
  "Assigned",
  "Completed",
  "Cancelled",
];

const BOOKING_STAGES = [
  "Pending",
  "Confirmed",
  "Assigned",
  "Completed",
];

const QUICK_ACTIONS = [
  {
    title: "My Inspections",
    description: "Check your upcoming visits",
    icon: "▦",
    color: "blue",
    path: "/customer/inspections",
  },
  {
    title: "My Painters",
    description: "View assigned professionals",
    icon: "▰",
    color: "purple",
    path: "/customer/painters",
  },
  {
    title: "Saved Addresses",
    description: "Manage your properties",
    icon: "⌖",
    color: "orange",
    path: "/customer/addresses",
  },
  {
    title: "Help & Support",
    description: "Get help with a booking",
    icon: "?",
    color: "green",
    path: "/customer/support",
  },
];

function formatDate(value) {
  if (!value) return "Not scheduled";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not scheduled";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getServiceName(booking) {
  if (booking.serviceId && typeof booking.serviceId === "object") {
    return booking.serviceId.name || booking.service || "Home painting service";
  }

  return booking.service || "Home painting service";
}

function getPainter(booking) {
  if (!booking.painterId) return null;

  if (typeof booking.painterId === "object") {
    return booking.painterId;
  }

  return null;
}

function getPainterName(booking) {
  const painter = getPainter(booking);

  if (!painter) return "Not assigned yet";

  return (
    painter.fullName ||
    painter.name ||
    painter.painterName ||
    "Painter assigned"
  );
}

function getAddress(booking) {
  const address = booking.address;

  if (address && typeof address === "object") {
    return [
      address.house,
      address.area,
      address.landmark,
      address.city,
      address.state,
      address.pincode,
    ]
      .filter(Boolean)
      .join(", ") || "Address not provided";
  }

  if (typeof address === "string" && address.trim()) {
    return address;
  }

  return "Address not provided";
}

function getStatusClass(status) {
  const normalized = String(status || "Pending").toLowerCase();

  return FILTERS.some(
    (filter) => filter.toLowerCase() === normalized
  )
    ? normalized
    : "pending";
}

function getStatusDescription(status) {
  const descriptions = {
    Pending: "Your booking is awaiting confirmation from HomGo.",
    Confirmed: "Your booking has been confirmed. Check your inspection details.",
    Assigned: "Your painter has been assigned to this booking.",
    Completed: "Your service booking has been completed.",
    Cancelled: "This booking has been cancelled.",
  };

  return descriptions[status] || "Your booking status will appear here.";
}

function StatusProgress({ status }) {
  if (status === "Cancelled") {
    return (
      <div className="hb-cancelled-progress">
        <span className="hb-progress-cancel-icon">!</span>
        <div>
          <strong>Booking cancelled</strong>
          <p>This booking is no longer active.</p>
        </div>
      </div>
    );
  }

  const currentIndex = BOOKING_STAGES.indexOf(status || "Pending");

  return (
    <div
      className="hb-progress"
      aria-label={`Booking status: ${status || "Pending"}`}
    >
      {BOOKING_STAGES.map((stage, index) => {
        const completed = currentIndex >= 0 && index < currentIndex;
        const current = index === currentIndex;

        return (
          <div
            key={stage}
            className={`hb-progress-step ${
              completed ? "is-complete" : ""
            } ${current ? "is-current" : ""}`}
          >
            <div className="hb-progress-marker">
              {completed ? "✓" : index + 1}
            </div>
            <span>{stage}</span>
          </div>
        );
      })}
    </div>
  );
}

function SummaryCard({ icon, label, value, color }) {
  return (
    <article className="hb-summary-card">
      <span className={`hb-summary-icon ${color}`} aria-hidden="true">
        {icon}
      </span>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function BookingDetailsModal({ booking, onClose, onSupport }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const painter = getPainter(booking);
  const address = getAddress(booking);

  return (
    <div
      className="hb-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="hb-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hb-modal-title"
      >
        <header className="hb-modal-header">
          <div>
            <span className="hb-eyebrow">YOUR BOOKING</span>
            <h2 id="hb-modal-title">
              {booking.bookingId || "Booking details"}
            </h2>
          </div>

          <button
            type="button"
            className="hb-icon-button"
            onClick={onClose}
            aria-label="Close booking details"
          >
            ×
          </button>
        </header>

        <div className="hb-modal-content">
          <div className="hb-modal-service">
            <div className="hb-service-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 20V10l8-6 8 6v10h-6v-6h-4v6H4Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div>
              <h3>{getServiceName(booking)}</h3>
              <p>Booked on {formatDate(booking.createdAt)}</p>
            </div>

            <span className={`hb-status ${getStatusClass(booking.bookingStatus)}`}>
              {booking.bookingStatus || "Pending"}
            </span>
          </div>

          <h3 className="hb-section-heading">Booking progress</h3>
          <StatusProgress status={booking.bookingStatus || "Pending"} />
          <p className="hb-status-description">
            {getStatusDescription(booking.bookingStatus || "Pending")}
          </p>

          <h3 className="hb-section-heading">Service information</h3>
          <div className="hb-detail-grid">
            <DetailRow label="Booking ID" value={booking.bookingId} />
            <DetailRow label="Service" value={getServiceName(booking)} />
            <DetailRow label="Property" value={booking.property} />
            <DetailRow label="Property type" value={booking.bhk} />
            <DetailRow
              label="Property area"
              value={
                booking.propertyArea
                  ? `${booking.propertyArea} sq. ft.`
                  : null
              }
            />
            <DetailRow label="Property status" value={booking.status} />
          </div>

          <h3 className="hb-section-heading">Inspection schedule</h3>
          <div className="hb-detail-grid">
            <DetailRow
              label="Inspection date"
              value={formatDate(booking.inspectionDate)}
            />
            <DetailRow
              label="Inspection time"
              value={booking.inspectionTime}
            />
          </div>

          <h3 className="hb-section-heading">Service address</h3>
          <div className="hb-address-box">
            <span className="hb-address-icon" aria-hidden="true">⌖</span>
            <p>{address}</p>
          </div>

          <h3 className="hb-section-heading">Your painter</h3>
          <div className="hb-painter-box">
            <div className="hb-painter-avatar" aria-hidden="true">P</div>
            <div className="hb-painter-copy">
              <strong>{getPainterName(booking)}</strong>
              <p>
                {painter?.phone
                  ? "Your assigned professional"
                  : "Contact details will appear when available."}
              </p>
            </div>

            {painter?.phone && (
              <a
                className="hb-button hb-button-contact"
                href={`tel:${String(painter.phone).replace(/[^\d+]/g, "")}`}
              >
                Contact
              </a>
            )}
          </div>

          {booking.notes && (
            <>
              <h3 className="hb-section-heading">Additional notes</h3>
              <p className="hb-notes">{booking.notes}</p>
            </>
          )}
        </div>

        <footer className="hb-modal-footer">
          <button
            type="button"
            className="hb-button hb-button-secondary"
            onClick={onSupport}
          >
            Get Help
          </button>
          <button
            type="button"
            className="hb-button hb-button-primary"
            onClick={onClose}
          >
            Done
          </button>
        </footer>
      </section>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="hb-detail-row">
      <span>{label}</span>
      <strong>{value || "Not provided"}</strong>
    </div>
  );
}

export default function MyBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [selectedBooking, setSelectedBooking] = useState(null);

  const customerName =
    localStorage.getItem("customerName") ||
    sessionStorage.getItem("customerName") ||
    "there";

  const fetchBookings = useCallback(async (isRefresh = false) => {
    const token =
      localStorage.getItem("customerToken") ||
      sessionStorage.getItem("customerToken");

    if (!token) {
      setBookings([]);
      setError("Please log in to view bookings linked to your account.");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/bookings/my-bookings`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "We couldn't load your bookings."
        );
      }

      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to HomGo. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const counts = useMemo(() => {
    const result = { All: bookings.length };

    FILTERS.slice(1).forEach((status) => {
      result[status] = bookings.filter(
        (booking) =>
          (booking.bookingStatus || "Pending") === status
      ).length;
    });

    return result;
  }, [bookings]);

  const visibleBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bookings
      .filter((booking) => {
        const status = booking.bookingStatus || "Pending";
        const matchesStatus = filter === "All" || status === filter;

        const searchable = [
          booking.bookingId,
          getServiceName(booking),
          booking.property,
          booking.address?.city,
          booking.address?.area,
          booking.address?.pincode,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return matchesStatus && (!query || searchable.includes(query));
      })
      .sort((a, b) => {
        const first = new Date(a.createdAt || 0).getTime();
        const second = new Date(b.createdAt || 0).getTime();

        return sortOrder === "newest"
          ? second - first
          : first - second;
      });
  }, [bookings, filter, search, sortOrder]);

  const goBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  const openSupport = () => {
    setSelectedBooking(null);
    navigate("/customer/support");
  };

  return (
    <main className="hb-page">
      <div className="hb-container">
        <button
          type="button"
          className="hb-back-button"
          onClick={goBack}
        >
          <span aria-hidden="true">←</span>
          Back
        </button>

        {/* Visual welcome banner */}
        <section className="hb-welcome-banner">
          <div className="hb-welcome-copy">
            <span className="hb-welcome-tag">
              YOUR HOME, YOUR WAY
            </span>

            <h2>Let’s make your home beautiful.</h2>

            <p>
              Welcome, {customerName}. Track your services, manage
              inspections, and keep your home transformation on track.
            </p>

            <button
              type="button"
              className="hb-button hb-welcome-button"
              onClick={() => navigate("/book-inspection")}
            >
              Book an Inspection <span aria-hidden="true">→</span>
            </button>
          </div>

          <img
            src="/images/homgo-bookings-hero.png"
            alt="A professional painter transforming a modern living room"
            className="hb-welcome-image"
          />
        </section>

        {/* Quick customer actions */}
        <section className="hb-quick-actions">
          <div className="hb-quick-heading">
            <h2>Everything you need</h2>
            <p>Your HomGo services, all in one place.</p>
          </div>

          <div className="hb-quick-grid">
            {QUICK_ACTIONS.map((item) => (
              <button
                type="button"
                className="hb-quick-card"
                key={item.path}
                onClick={() => navigate(item.path)}
              >
                <span
                  className={`hb-quick-icon ${item.color}`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>

                <span className="hb-quick-text">
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </span>

                <span className="hb-quick-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Booking summary */}
        <section className="hb-summary" aria-label="Booking summary">
          <SummaryCard
            icon="▤"
            label="Total bookings"
            value={loading ? "—" : counts.All}
            color="blue"
          />
          <SummaryCard
            icon="◷"
            label="Awaiting confirmation"
            value={loading ? "—" : counts.Pending}
            color="hb-icon-pending"
          />
          <SummaryCard
            icon="↗"
            label="In progress"
            value={
              loading
                ? "—"
                : counts.Confirmed + counts.Assigned
            }
            color="hb-icon-progress"
          />
          <SummaryCard
            icon="✓"
            label="Completed"
            value={loading ? "—" : counts.Completed}
            color="hb-icon-complete"
          />
        </section>

        {/* Booking management */}
        <section className="hb-bookings-section">
          <div className="hb-section-top">
            <div>
              <h2>Your service bookings</h2>
              <p>
                Track progress, review details, and contact your assigned
                painter when available.
              </p>
            </div>

            <button
              type="button"
              className="hb-refresh-button"
              onClick={() => fetchBookings(true)}
              disabled={loading || refreshing}
            >
              <span aria-hidden="true">↻</span>
              {refreshing ? "Refreshing…" : "Refresh"}
            </button>
          </div>

          <div className="hb-toolbar">
            <label className="hb-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by booking ID, service, or property..."
                aria-label="Search bookings"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </label>

            <label className="hb-sort">
              <span>Sort by</span>
              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </label>
          </div>

          <div className="hb-filter-list" aria-label="Filter bookings">
            {FILTERS.map((status) => (
              <button
                type="button"
                key={status}
                className={`hb-filter ${filter === status ? "active" : ""}`}
                onClick={() => setFilter(status)}
                aria-pressed={filter === status}
              >
                {status}
                <span>{loading ? "—" : counts[status]}</span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="hb-state-panel" aria-live="polite">
              <div className="hb-spinner" />
              <h3>Loading your bookings</h3>
              <p>Getting your latest HomGo booking information.</p>
            </div>
          ) : error ? (
            <div className="hb-state-panel" role="alert">
              <div className="hb-state-icon hb-state-error">!</div>
              <h3>We couldn’t load your bookings</h3>
              <p>{error}</p>

              <button
                type="button"
                className="hb-button hb-button-primary"
                onClick={() => fetchBookings()}
              >
                Try again
              </button>
            </div>
          ) : visibleBookings.length === 0 ? (
            <div className="hb-state-panel hb-empty-state">
              <div className="hb-empty-illustration" aria-hidden="true">
                <div className="hb-empty-house">⌂</div>
                <span className="hb-empty-spark spark-one">✦</span>
                <span className="hb-empty-spark spark-two">✦</span>
                <span className="hb-empty-circle" />
              </div>

              <h3>
                {search || filter !== "All"
                  ? "No matching bookings"
                  : "Your beautiful home journey starts here"}
              </h3>

              <p>
                {search || filter !== "All"
                  ? "Try a different search or clear your filters to find your booking."
                  : "Book your first HomGo inspection and keep all your service details, updates, and painter information together."}
              </p>

              {search || filter !== "All" ? (
                <button
                  type="button"
                  className="hb-button hb-button-secondary"
                  onClick={() => {
                    setSearch("");
                    setFilter("All");
                  }}
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  className="hb-button hb-button-primary"
                  onClick={() => navigate("/book-inspection")}
                >
                  Book Your Inspection <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          ) : (
            <div className="hb-booking-list">
              {visibleBookings.map((booking) => {
                const status = booking.bookingStatus || "Pending";
                const painter = getPainter(booking);

                return (
                  <article
                    className="hb-booking-card"
                    key={booking._id || booking.bookingId}
                  >
                    <div className="hb-card-header">
                      <div className="hb-card-reference">
                        <span>BOOKING REFERENCE</span>
                        <strong>{booking.bookingId || "Not available"}</strong>
                        <small>
                          Booked on {formatDate(booking.createdAt)}
                        </small>
                      </div>

                      <span className={`hb-status ${getStatusClass(status)}`}>
                        <span className="hb-status-dot" />
                        {status}
                      </span>
                    </div>

                    <div className="hb-card-main">
                      <div className="hb-service-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                          <path
                            d="M4 20V10l8-6 8 6v10h-6v-6h-4v6H4Z"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>

                      <div className="hb-service-info">
                        <h3>{getServiceName(booking)}</h3>
                        <p>
                          {booking.property || "Property details"}
                          {booking.bhk ? ` · ${booking.bhk}` : ""}
                          {booking.propertyArea
                            ? ` · ${booking.propertyArea} sq. ft.`
                            : ""}
                        </p>
                        <p className="hb-inspection-line">
                          <span aria-hidden="true">▦</span>
                          Inspection: {formatDate(booking.inspectionDate)}
                          {booking.inspectionTime
                            ? ` · ${booking.inspectionTime}`
                            : ""}
                        </p>
                      </div>

                      <div className="hb-painter-info">
                        <span>ASSIGNED PAINTER</span>
                        <strong>{getPainterName(booking)}</strong>
                      </div>
                    </div>

                    <div className="hb-card-progress">
                      <StatusProgress status={status} />
                      <p>{getStatusDescription(status)}</p>
                    </div>

                    <div className="hb-card-footer">
                      <div className="hb-address-preview">
                        <span aria-hidden="true">⌖</span>
                        <span>{getAddress(booking)}</span>
                      </div>

                      <div className="hb-card-actions">
                        {painter?.phone && (
                          <a
                            className="hb-button hb-button-contact"
                            href={`tel:${String(painter.phone).replace(/[^\d+]/g, "")}`}
                          >
                            ☎ Contact Painter
                          </a>
                        )}

                        <button
                          type="button"
                          className="hb-button hb-button-outline"
                          onClick={() => setSelectedBooking(booking)}
                        >
                          View Details <span aria-hidden="true">→</span>
                        </button>

                        {status !== "Completed" &&
                          status !== "Cancelled" && (
                            <button
                              type="button"
                              className="hb-button hb-button-secondary"
                              onClick={() => navigate("/customer/support")}
                            >
                              Get Help
                            </button>
                          )}
                      </div>
                    </div>
                  </article>
                );
              })}

              <p className="hb-results-count" aria-live="polite">
                Showing {visibleBookings.length} of {bookings.length} bookings
              </p>
            </div>
          )}
        </section>

        {/* Support banner */}
        <aside className="hb-support-banner">
          <div className="hb-support-icon" aria-hidden="true">?</div>
          <div>
            <h3>Need help with a booking?</h3>
            <p>
              Our team is here to help you with your HomGo service.
            </p>
          </div>
          <button
            type="button"
            className="hb-support-link"
            onClick={() => navigate("/customer/support")}
          >
            Help & Support <span aria-hidden="true">→</span>
          </button>
        </aside>
      </div>

      {selectedBooking && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onSupport={openSupport}
        />
      )}
    </main>
  );
}
