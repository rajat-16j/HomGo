
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./CustomerPainters.css";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

function getToken() {
  return (
    localStorage.getItem("customerToken") ||
    sessionStorage.getItem("customerToken")
  );
}

function formatDate(value) {
  if (!value) return "Not scheduled";

  const raw = String(value).trim();
  let date;

  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const indian = raw.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);

  if (iso) {
    date = new Date(+iso[1], +iso[2] - 1, +iso[3]);
  } else if (indian) {
    date = new Date(+indian[3], +indian[2] - 1, +indian[1]);
  } else {
    date = new Date(raw);
  }

  return Number.isNaN(date.getTime())
    ? raw
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

function serviceName(booking) {
  return (
    booking.serviceId?.name ||
    booking.serviceId?.serviceName ||
    booking.service ||
    "Painting Service"
  );
}

function bookingAddress(booking) {
  if (typeof booking.address === "string" && booking.address.trim()) {
    return booking.address;
  }

  const address =
    booking.address && typeof booking.address === "object"
      ? booking.address
      : booking;

  return [
    address.houseNumber || address.house,
    address.street || address.area,
    address.landmark,
    address.city,
    address.state,
    address.pinCode || address.pincode,
  ]
    .filter(Boolean)
    .join(", ") || "Address not available";
}

function statusClass(status) {
  return String(status || "Pending").toLowerCase().replace(/\s+/g, "-");
}

function normalizePhone(phone) {
  return String(phone || "").replace(/[^\d+]/g, "");
}

export default function CustomerPainters() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadBookings() {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError("Please log in to view your assigned painters.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/bookings/my-bookings`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load your assigned painters."
          );
        }

        const list = Array.isArray(data)
          ? data
          : Array.isArray(data.bookings)
            ? data.bookings
            : Array.isArray(data.data)
              ? data.data
              : [];

        setBookings(list);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBookings();

    return () => controller.abort();
  }, []);

  const painters = useMemo(() => {
    const assigned = new Map();

    bookings.forEach((booking) => {
      const painter = booking.painterId;

      // The API populates painterId with the assigned painter object.
      if (!painter || typeof painter !== "object" || !painter._id) {
        return;
      }

      if (!assigned.has(String(painter._id))) {
        assigned.set(String(painter._id), {
          painter,
          bookings: [],
        });
      }

      assigned.get(String(painter._id)).bookings.push(booking);
    });

    return Array.from(assigned.values()).map((entry) => ({
      ...entry,
      bookings: entry.bookings.sort((a, b) => {
        const dateA = new Date(a.date || a.inspectionDate || 0).getTime();
        const dateB = new Date(b.date || b.inspectionDate || 0).getTime();
        return dateB - dateA;
      }),
    }));
  }, [bookings]);

  const filteredPainters = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return painters;

    return painters.filter(({ painter, bookings: painterBookings }) => {
      const content = [
        painter.name,
        painter.phone,
        painter.email,
        painter.address,
        ...painterBookings.flatMap((booking) => [
          booking.bookingId,
          serviceName(booking),
          booking.bookingStatus,
          booking.city,
        ]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return content.includes(query);
    });
  }, [painters, search]);

  const assignedBookingsCount = painters.reduce(
    (total, entry) => total + entry.bookings.length,
    0
  );

  return (
    <main className="customer-painters-page">
      <div className="customer-painters-container">
        <header className="customer-painters-header">
          <div>
            <span className="customer-painters-eyebrow">
              YOUR HOMGO ACCOUNT
            </span>
            <h1>My Painters</h1>
            <p>
              Meet your assigned professionals and find their details
              alongside your bookings.
            </p>
          </div>

          <Link
            to="/customer/bookings"
            className="customer-painters-primary-button"
          >
            View my bookings →
          </Link>
        </header>

        <section className="customer-painters-stats">
          <div className="customer-painters-stat">
            <span className="customer-painters-stat-icon">♙</span>
            <div>
              <span>Assigned painters</span>
              <strong>{painters.length}</strong>
            </div>
          </div>

          <div className="customer-painters-stat">
            <span className="customer-painters-stat-icon">▤</span>
            <div>
              <span>Bookings with painters</span>
              <strong>{assignedBookingsCount}</strong>
            </div>
          </div>
        </section>

        <section className="customer-painters-list-section">
          <div className="customer-painters-list-heading">
            <div>
              <h2>Your professionals</h2>
              <p>
                Only painters assigned to your bookings appear here.
              </p>
            </div>

            <input
              type="search"
              aria-label="Search assigned painters"
              placeholder="Search name, service or booking..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="customer-painters-search"
            />
          </div>

          {loading ? (
            <div className="customer-painters-message">
              <span className="customer-painters-loader" />
              <p>Loading your painters...</p>
            </div>
          ) : error ? (
            <div className="customer-painters-message error">
              <h3>Couldn't load your painters</h3>
              <p>{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          ) : filteredPainters.length === 0 ? (
            <div className="customer-painters-message">
              <div className="customer-painters-empty-icon">♙</div>
              <h3>
                {search
                  ? "No matching painters"
                  : "No painter assigned yet"}
              </h3>
              <p>
                {search
                  ? "Try a different search term."
                  : "When a painter is assigned to one of your bookings, their contact and booking details will appear here."}
              </p>

              {!search && (
                <Link
                  to="/customer/bookings"
                  className="customer-painters-primary-button"
                >
                  Check my bookings
                </Link>
              )}
            </div>
          ) : (
            <div className="customer-painters-grid">
              {filteredPainters.map(({ painter, bookings: painterBookings }) => (
                <article
                  className="customer-painter-card"
                  key={painter._id}
                >
                  <div className="customer-painter-card-header">
                    <div className="customer-painter-avatar">
                      {painter.name?.trim()?.charAt(0)?.toUpperCase() || "P"}
                    </div>

                    <div className="customer-painter-identity">
                      <h3>{painter.name || "Assigned painter"}</h3>
                      <span className="customer-painter-role">
                        HomGo painting professional
                      </span>
                    </div>

                    <span className="customer-painter-assigned-badge">
                      Assigned
                    </span>
                  </div>

                  <div className="customer-painter-contact">
                    {painter.phone ? (
                      <a href={`tel:${normalizePhone(painter.phone)}`}>
                        <span>☎</span>
                        <div>
                          <small>Phone number</small>
                          <strong>{painter.phone}</strong>
                        </div>
                      </a>
                    ) : (
                      <div>
                        <span>☎</span>
                        <div>
                          <small>Phone number</small>
                          <strong>Not available</strong>
                        </div>
                      </div>
                    )}

                    {painter.email && (
                      <div>
                        <span>✉</span>
                        <div>
                          <small>Email</small>
                          <strong className="customer-painter-email">
                            {painter.email}
                          </strong>
                        </div>
                      </div>
                    )}
                  </div>

                  {painter.address && (
                    <div className="customer-painter-address">
                      <small>Painter address</small>
                      <p>{painter.address}</p>
                    </div>
                  )}

                  <div className="customer-painter-bookings">
                    <div className="customer-painter-bookings-heading">
                      <h4>Assigned bookings</h4>
                      <span>{painterBookings.length}</span>
                    </div>

                    {painterBookings.map((booking) => {
                      const status =
                        booking.bookingStatus || booking.status || "Pending";

                      return (
                        <div
                          className="customer-painter-booking"
                          key={booking._id || booking.bookingId}
                        >
                          <div className="customer-painter-booking-top">
                            <div>
                              <strong>{serviceName(booking)}</strong>
                              <small>
                                Booking ID:{" "}
                                {booking.bookingId ||
                                  String(booking._id || "").slice(-8)}
                              </small>
                            </div>

                            <span
                              className={`customer-painter-booking-status ${statusClass(status)}`}
                            >
                              {status}
                            </span>
                          </div>

                          <div className="customer-painter-booking-detail">
                            <span>Inspection</span>
                            <strong>
                              {formatDate(
                                booking.date || booking.inspectionDate
                              )}
                              {" · "}
                              {booking.time || booking.inspectionTime || "Time not set"}
                            </strong>
                          </div>

                          <div className="customer-painter-booking-detail">
                            <span>Address</span>
                            <p>{bookingAddress(booking)}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="customer-painter-card-footer">
                    <span>Need more details?</span>
                    <Link to="/customer/bookings">View bookings →</Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
