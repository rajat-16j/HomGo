
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./CustomerInspections.css";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

function getToken() {
  return (
    localStorage.getItem("customerToken") ||
    sessionStorage.getItem("customerToken")
  );
}

// Parse date-only strings in local time to avoid timezone shifts.
function parseInspectionDate(value) {
  if (!value) return null;

  const raw = String(value).trim();
  let date = null;

  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (isoMatch) {
    date = new Date(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3])
    );
  } else {
    const indianMatch = raw.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);

    if (indianMatch) {
      date = new Date(
        Number(indianMatch[3]),
        Number(indianMatch[2]) - 1,
        Number(indianMatch[1])
      );
    } else {
      const parsed = new Date(raw);
      if (!Number.isNaN(parsed.getTime())) {
        date = new Date(
          parsed.getFullYear(),
          parsed.getMonth(),
          parsed.getDate()
        );
      }
    }
  }

  if (
    !date ||
    Number.isNaN(date.getTime()) ||
    date.getMonth() < 0 ||
    date.getMonth() > 11
  ) {
    return null;
  }

  return date;
}

function formatDate(value) {
  const date = parseInspectionDate(value);

  return date
    ? date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : value || "Date not provided";
}

function getServiceName(booking) {
  return (
    booking.serviceId?.name ||
    booking.serviceId?.serviceName ||
    booking.service ||
    "Painting Service"
  );
}

function getFullAddress(booking) {
  if (typeof booking.address === "string" && booking.address.trim()) {
    return booking.address;
  }

  if (booking.address && typeof booking.address === "object") {
    const address = booking.address;
    const parts = [
      address.houseNumber || address.house,
      address.street || address.area,
      address.landmark,
      address.city,
      address.state,
      address.pinCode || address.pincode,
    ].filter(Boolean);

    if (parts.length) return parts.join(", ");
  }

  return [
    booking.house,
    booking.area,
    booking.landmark,
    booking.city,
    booking.state,
    booking.pincode,
  ]
    .filter(Boolean)
    .join(", ") || "Address not available";
}

function getPropertyName(booking) {
  return (
    booking.property ||
    booking.propertyType ||
    "Property details unavailable"
  );
}

function getBookingId(booking) {
  return booking.bookingId || String(booking._id || "").slice(-8).toUpperCase();
}

function getStatusClass(status) {
  return String(status || "Pending")
    .toLowerCase()
    .replace(/\s+/g, "-");
}

function InspectionCard({ booking, type }) {
  const status = booking.bookingStatus || booking.status || "Pending";
  const inspectionDate = booking.date || booking.inspectionDate;
  const inspectionTime = booking.time || booking.inspectionTime;

  return (
    <article className="inspection-card">
      <div className="inspection-card-top">
        <div>
          <span className={`inspection-type ${type}`}>
            <span className="inspection-type-dot" />
            {type === "upcoming" ? "Upcoming inspection" : "Past inspection"}
          </span>

          <h3>{getServiceName(booking)}</h3>
          <p className="inspection-booking-id">
            Booking ID: {getBookingId(booking)}
          </p>
        </div>

        <span className={`inspection-status ${getStatusClass(status)}`}>
          {status}
        </span>
      </div>

      <div className="inspection-schedule">
        <div className="inspection-schedule-item">
          <span className="inspection-detail-icon">▦</span>
          <div>
            <span className="inspection-detail-label">Inspection date</span>
            <strong>{formatDate(inspectionDate)}</strong>
          </div>
        </div>

        <div className="inspection-schedule-item">
          <span className="inspection-detail-icon">◷</span>
          <div>
            <span className="inspection-detail-label">Inspection time</span>
            <strong>{inspectionTime || "Time not provided"}</strong>
          </div>
        </div>
      </div>

      <div className="inspection-info">
        <div>
          <span className="inspection-detail-label">Property</span>
          <p>{getPropertyName(booking)}</p>
        </div>

        {booking.bhk && (
          <div>
            <span className="inspection-detail-label">Configuration</span>
            <p>{booking.bhk}</p>
          </div>
        )}

        {booking.propertyArea != null && booking.propertyArea !== "" && (
          <div>
            <span className="inspection-detail-label">Property area</span>
            <p>{booking.propertyArea}</p>
          </div>
        )}
      </div>

      <div className="inspection-address">
        <span className="inspection-detail-icon">⌖</span>
        <div>
          <span className="inspection-detail-label">Inspection address</span>
          <p>{getFullAddress(booking)}</p>
        </div>
      </div>

      {booking.notes && (
        <div className="inspection-notes">
          <span className="inspection-detail-label">Notes</span>
          <p>{booking.notes}</p>
        </div>
      )}

      <div className="inspection-card-footer">
        <span>
          {type === "upcoming"
            ? "Please be available at the scheduled time."
            : "Inspection date has passed."}
        </span>

        <Link to="/customer/bookings">View bookings →</Link>
      </div>
    </article>
  );
}

export default function CustomerInspections() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("upcoming");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadInspections() {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError("Please log in to view your inspections.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/bookings/my-bookings`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            signal: controller.signal,
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load your inspections."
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

    loadInspections();

    return () => controller.abort();
  }, []);

  const { upcoming, past, undated } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingItems = [];
    const pastItems = [];
    const undatedItems = [];

    bookings.forEach((booking) => {
      const date = parseInspectionDate(
        booking.date || booking.inspectionDate
      );

      if (!date) {
        undatedItems.push(booking);
      } else if (date >= today) {
        upcomingItems.push(booking);
      } else {
        pastItems.push(booking);
      }
    });

    const byDateAscending = (a, b) =>
      (parseInspectionDate(a.date || a.inspectionDate)?.getTime() || 0) -
      (parseInspectionDate(b.date || b.inspectionDate)?.getTime() || 0);

    upcomingItems.sort(byDateAscending);
    pastItems.sort((a, b) => byDateAscending(b, a));

    return {
      upcoming: upcomingItems,
      past: pastItems,
      undated: undatedItems,
    };
  }, [bookings]);

  const visibleBookings = useMemo(() => {
    const list =
      activeTab === "upcoming"
        ? upcoming
        : activeTab === "past"
          ? past
          : undated;

    const query = search.trim().toLowerCase();

    if (!query) return list;

    return list.filter((booking) => {
      const searchable = [
        getServiceName(booking),
        getBookingId(booking),
        booking.bookingStatus,
        booking.status,
        getPropertyName(booking),
        getFullAddress(booking),
        booking.date,
        booking.inspectionDate,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [activeTab, upcoming, past, undated, search]);

  return (
    <main className="customer-inspections-page">
      <div className="inspections-container">
        <header className="inspections-header">
          <div>
            <span className="inspections-eyebrow">YOUR HOMGO ACCOUNT</span>
            <h1>My Inspections</h1>
            <p>
              Keep track of your upcoming appointments and previous
              inspections in one place.
            </p>
          </div>

          <Link className="inspections-book-button" to="/book-inspection">
            + Book an inspection
          </Link>
        </header>

        <section className="inspections-summary">
          <div className="inspections-summary-card">
            <span className="summary-icon upcoming-icon">◷</span>
            <div>
              <span>Upcoming</span>
              <strong>{upcoming.length}</strong>
            </div>
          </div>

          <div className="inspections-summary-card">
            <span className="summary-icon past-icon">✓</span>
            <div>
              <span>Past inspections</span>
              <strong>{past.length}</strong>
            </div>
          </div>

          <div className="inspections-summary-card">
            <span className="summary-icon all-icon">▤</span>
            <div>
              <span>Total bookings</span>
              <strong>{bookings.length}</strong>
            </div>
          </div>
        </section>

        <section className="inspections-list-section">
          <div className="inspections-list-heading">
            <div>
              <h2>Inspection history</h2>
              <p>Choose a category to see your inspection schedule.</p>
            </div>

            <input
              type="search"
              className="inspections-search"
              placeholder="Search inspections..."
              aria-label="Search inspections"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="inspection-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "upcoming"}
              className={activeTab === "upcoming" ? "active" : ""}
              onClick={() => setActiveTab("upcoming")}
            >
              Upcoming <span>{upcoming.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "past"}
              className={activeTab === "past" ? "active" : ""}
              onClick={() => setActiveTab("past")}
            >
              Past <span>{past.length}</span>
            </button>

            {undated.length > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "undated"}
                className={activeTab === "undated" ? "active" : ""}
                onClick={() => setActiveTab("undated")}
              >
                Date unavailable <span>{undated.length}</span>
              </button>
            )}
          </div>

          {loading ? (
            <div className="inspections-message">
              <span className="inspections-loader" />
              <p>Loading your inspections...</p>
            </div>
          ) : error ? (
            <div className="inspections-message error">
              <h3>Couldn't load inspections</h3>
              <p>{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          ) : visibleBookings.length === 0 ? (
            <div className="inspections-message">
              <div className="inspections-empty-icon">▦</div>
              <h3>
                {search
                  ? "No matching inspections"
                  : activeTab === "upcoming"
                    ? "No upcoming inspections"
                    : activeTab === "past"
                      ? "No past inspections yet"
                      : "Inspection dates unavailable"}
              </h3>
              <p>
                {search
                  ? "Try another search term."
                  : activeTab === "upcoming"
                    ? "Your future inspection appointments will appear here."
                    : activeTab === "past"
                      ? "Completed dates will appear here after their scheduled dates pass."
                      : "These bookings don't have a readable inspection date."}
              </p>

              {!search && activeTab === "upcoming" && (
                <Link
                  className="inspections-book-button"
                  to="/book-inspection"
                >
                  Book your first inspection
                </Link>
              )}
            </div>
          ) : (
            <div className="inspection-cards">
              {visibleBookings.map((booking) => (
                <InspectionCard
                  key={booking._id || booking.bookingId}
                  booking={booking}
                  type={activeTab === "upcoming" ? "upcoming" : "past"}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
