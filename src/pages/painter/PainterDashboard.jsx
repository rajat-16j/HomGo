
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaPaintRoller,
  FaClipboardList,
  FaClock,
  FaCheckCircle,
  FaSearch,
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaCalendarAlt,
  FaReceipt,
  FaSignOutAlt,
  FaUser,
  FaRupeeSign,
  FaSyncAlt,
  FaTimes,
  FaPrint,
  FaHashtag,
  FaInfoCircle,
} from "react-icons/fa";

import "./PainterDashboard.css";

const API =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getStored = (key) =>
  localStorage.getItem(key) || sessionStorage.getItem(key) || "";

/* Prioritize the public booking reference, not MongoDB _id. */
const getBookingId = (booking) => {
  const id =
    booking.bookingId ||
    booking.bookingNumber ||
    booking.bookingCode ||
    booking.bookingReference ||
    booking.bookingRef ||
    booking.displayId ||
    booking.referenceNumber ||
    booking._id ||
    booking.id;

  if (!id) return "ID unavailable";

  const value = String(id);
  return value.startsWith("#") ? value : `#${value}`;
};

const getCustomer = (booking) => {
  const user = booking.userId || booking.customer || {};

  return {
    name:
      user.fullName ||
      user.name ||
      booking.customerName ||
      "Customer",
    phone:
      user.phone ||
      booking.customerPhone ||
      booking.phone ||
      "",
    email:
      user.email ||
      booking.customerEmail ||
      "",
  };
};

const getService = (booking) => {
  const service = booking.serviceId || booking.service || {};

  return (
    service.name ||
    service.title ||
    booking.serviceName ||
    booking.serviceTitle ||
    "Home painting service"
  );
};

const getAddress = (booking) => {
  const address = booking.addressDetails || booking.address || {};

  if (typeof address === "string") {
    return {
      full: address || "Address not provided",
      area: booking.area || booking.locality || "",
      city: booking.city || "",
      state: booking.state || "",
      pincode: booking.pincode || booking.pinCode || "",
    };
  }

  const parts = [
    address.houseNumber,
    address.flatNumber,
    address.building,
    address.street,
    address.landmark,
    address.area,
    address.locality,
    address.city,
    address.state,
    address.pincode || address.pinCode,
  ].filter(Boolean);

  return {
    full:
      address.fullAddress ||
      address.formattedAddress ||
      parts.join(", ") ||
      booking.fullAddress ||
      "Address not provided",
    area:
      address.area ||
      address.locality ||
      booking.area ||
      booking.locality ||
      "",
    city: address.city || booking.city || "",
    state: address.state || booking.state || "",
    pincode:
      address.pincode ||
      address.pinCode ||
      booking.pincode ||
      booking.pinCode ||
      "",
  };
};

const getBookingStatus = (booking) =>
  booking.bookingStatus || booking.status || "Pending";

const getPayment = (booking) => {
  const payment =
    booking.paymentDetails ||
    booking.payment ||
    booking.transaction ||
    {};

  return {
    status:
      payment.status ||
      booking.paymentStatus ||
      "Not provided",
    method:
      payment.method ||
      payment.paymentMethod ||
      booking.paymentMethod ||
      "Not provided",
    transactionId:
      payment.transactionId ||
      payment.razorpayPaymentId ||
      payment.paymentId ||
      booking.transactionId ||
      "",
    amount:
      payment.amount ??
      booking.paidAmount ??
      booking.totalAmount ??
      booking.finalAmount ??
      booking.amount ??
      null,
    currency: payment.currency || booking.currency || "INR",
    receiptNumber:
      payment.receiptNumber ||
      payment.receiptId ||
      booking.receiptNumber ||
      booking.receiptId ||
      "",
    paidAt:
      payment.paidAt ||
      payment.paymentDate ||
      booking.paidAt ||
      "",
  };
};

const formatDate = (value) => {
  if (!value) return "Not scheduled";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "Not provided";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatMoney = (amount, currency = "INR") => {
  if (amount === null || amount === undefined || amount === "") {
    return "Not provided";
  }

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount)) return String(amount);

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(numericAmount);
  } catch {
    return `${currency} ${numericAmount}`;
  }
};

const normalise = (value) =>
  String(value || "").trim().toLowerCase();

const statusClass = (status) => {
  const value = normalise(status);

  if (
    value.includes("complete") ||
    value.includes("delivered") ||
    value.includes("paid")
  ) {
    return "p-status p-status-success";
  }

  if (
    value.includes("cancel") ||
    value.includes("reject") ||
    value.includes("fail")
  ) {
    return "p-status p-status-danger";
  }

  if (
    value.includes("progress") ||
    value.includes("confirm") ||
    value.includes("assign")
  ) {
    return "p-status p-status-progress";
  }

  return "p-status p-status-pending";
};

export default function PainterDashboard() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const [painterName, setPainterName] = useState(
    getStored("painterName") || "Painter"
  );

  const painterEmail = getStored("painterEmail");

  const clearPainterAuth = useCallback(() => {
    const keys = [
      "painterToken",
      "painterRole",
      "painterLoggedIn",
      "painterId",
      "painterName",
      "painterEmail",
      "painterPhone",
    ];

    [localStorage, sessionStorage].forEach((storage) => {
      keys.forEach((key) => storage.removeItem(key));
    });
  }, []);

  const fetchBookings = useCallback(
    async (isRefresh = false) => {
      const token = getStored("painterToken");
      const role = getStored("painterRole");

      if (!token || role !== "painter") {
        navigate("/login", { replace: true });
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await fetch(`${API}/painters/my-bookings`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        let data = {};

        try {
          data = await response.json();
        } catch {
          // Handle a non-JSON response below.
        }

        if (response.status === 401 || response.status === 403) {
          clearPainterAuth();
          navigate("/login", { replace: true });
          return;
        }

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load your assigned bookings."
          );
        }

        setBookings(
          Array.isArray(data.bookings) ? data.bookings : []
        );

        setPainterName(getStored("painterName") || "Painter");
      } catch (err) {
        setError(
          err.message ||
            "Could not connect to HomGo. Check your backend server."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [clearPainterAuth, navigate]
  );

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const stats = useMemo(() => {
    const completed = bookings.filter((booking) =>
      normalise(getBookingStatus(booking)).includes("complete")
    ).length;

    const inProgress = bookings.filter((booking) =>
      normalise(getBookingStatus(booking)).includes("progress")
    ).length;

    const pending = bookings.filter((booking) => {
      const status = normalise(getBookingStatus(booking));
      return (
        status.includes("pending") ||
        status.includes("confirm") ||
        status.includes("assign")
      );
    }).length;

    return {
      assigned: bookings.length,
      completed,
      inProgress,
      pending,
    };
  }, [bookings]);

  const filteredBookings = useMemo(
    () =>
      bookings.filter((booking) => {
        const customer = getCustomer(booking);
        const address = getAddress(booking);
        const payment = getPayment(booking);

        const searchableText = [
          getBookingId(booking),
          customer.name,
          customer.phone,
          customer.email,
          getService(booking),
          address.full,
          address.area,
          address.city,
          address.pincode,
          getBookingStatus(booking),
          payment.receiptNumber,
          payment.transactionId,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        const matchesSearch = searchableText.includes(
          search.trim().toLowerCase()
        );

        const status = normalise(getBookingStatus(booking));

        const matchesStatus =
          statusFilter === "All" ||
          (statusFilter === "Pending" && status.includes("pending")) ||
          (statusFilter === "In Progress" && status.includes("progress")) ||
          (statusFilter === "Completed" && status.includes("complete")) ||
          (statusFilter === "Cancelled" && status.includes("cancel"));

        return matchesSearch && matchesStatus;
      }),
    [bookings, search, statusFilter]
  );

  const logout = () => {
    clearPainterAuth();
    navigate("/login", { replace: true });
  };

  return (
    <main className="p-dashboard">
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          .p-print-receipt, .p-print-receipt * {
            visibility: visible !important;
          }
          .p-print-receipt {
            display: block !important;
            position: absolute !important;
            inset: 0 auto auto 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 24px !important;
            color: #111827 !important;
            background: #fff !important;
            box-shadow: none !important;
          }
          .p-no-print { display: none !important; }
          @page { size: A4; margin: 12mm; }
        }
      `}</style>

      <header className="p-topbar p-no-print">
        <div className="p-brand">
          <div className="p-brand-icon"><FaPaintRoller /></div>
          <div>
            <div className="p-brand-name">HomGo</div>
            <div className="p-brand-caption">Painter workspace</div>
          </div>
        </div>

        <div className="p-topbar-actions">
          <button
            type="button"
            className="p-button p-button-light"
            onClick={() => fetchBookings(true)}
            disabled={refreshing || loading}
          >
            <FaSyncAlt className={refreshing ? "p-spin" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <button
            type="button"
            className="p-button p-button-logout"
            onClick={logout}
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </header>

      <section className="p-welcome p-no-print">
        <div>
          <span className="p-eyebrow">PAINTER PORTAL</span>
          <h1>Welcome back, {painterName}</h1>
          <p>
            Manage assigned jobs, customer information, locations,
            and booking receipts.
          </p>
        </div>

        <div className="p-profile">
          <div className="p-avatar"><FaUser /></div>
          <div>
            <strong>{painterName}</strong>
            <span>{painterEmail || "Painter account"}</span>
          </div>
        </div>
      </section>

      <section className="p-stats p-no-print">
        <StatCard icon={<FaClipboardList />} label="Total assigned" value={stats.assigned} tone="blue" />
        <StatCard icon={<FaClock />} label="Pending" value={stats.pending} tone="orange" />
        <StatCard icon={<FaPaintRoller />} label="In progress" value={stats.inProgress} tone="purple" />
        <StatCard icon={<FaCheckCircle />} label="Completed" value={stats.completed} tone="green" />
      </section>

      <section className="p-panel p-no-print">
        <div className="p-panel-heading">
          <div>
            <h2>My assigned bookings</h2>
            <p>Booking references, customer details, and receipts.</p>
          </div>
          <span className="p-count">
            {filteredBookings.length} job{filteredBookings.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="p-toolbar">
          <label className="p-search">
            <FaSearch />
            <input
              type="search"
              placeholder="Search booking ID, customer, area, phone..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <select
            className="p-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter bookings by status"
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In progress</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {error && (
          <div className="p-error" role="alert">
            <FaInfoCircle />
            <span>{error}</span>
            <button
              type="button"
              className="p-button p-button-light"
              onClick={() => fetchBookings(true)}
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="p-empty">
            <div className="p-loader" />
            <strong>Loading assigned bookings</strong>
            <p>Please wait while your jobs load.</p>
          </div>
        ) : !error && filteredBookings.length === 0 ? (
          <div className="p-empty">
            <div className="p-empty-icon"><FaClipboardList /></div>
            <strong>
              {bookings.length === 0
                ? "No assigned bookings yet"
                : "No matching bookings"}
            </strong>
            <p>
              {bookings.length === 0
                ? "Bookings assigned to you will appear here."
                : "Try another search or status filter."}
            </p>
          </div>
        ) : (
          <div className="p-booking-list">
            {filteredBookings.map((booking) => {
              const customer = getCustomer(booking);
              const address = getAddress(booking);
              const payment = getPayment(booking);

              return (
                <article
                  className="p-booking-card"
                  key={booking._id || booking.id || getBookingId(booking)}
                >
                  <div className="p-booking-head">
                    <div className="p-booking-service-icon">
                      <FaPaintRoller />
                    </div>

                    <div className="p-booking-main">
                      <span className="p-booking-id">
                        <FaHashtag /> {getBookingId(booking)}
                      </span>
                      <h3>{getService(booking)}</h3>
                      <span className={statusClass(getBookingStatus(booking))}>
                        {getBookingStatus(booking)}
                      </span>
                    </div>

                    <div className="p-booking-date">
                      <FaCalendarAlt />
                      <span>
                        {formatDate(
                          booking.bookingDate ||
                          booking.scheduledDate ||
                          booking.appointmentDate
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="p-booking-grid">
                    <InfoItem icon={<FaUser />} label="Customer" value={customer.name} />
                    <InfoItem icon={<FaPhone />} label="Phone number" value={customer.phone || "Not provided"} />
                    <InfoItem icon={<FaEnvelope />} label="Email" value={customer.email || "Not provided"} />
                    <InfoItem icon={<FaMapMarkerAlt />} label="Area / locality" value={address.area || "Not provided"} />
                    <InfoItem icon={<FaMapMarkerAlt />} label="Job address" value={address.full} wide />
                    <InfoItem icon={<FaRupeeSign />} label="Booking amount" value={formatMoney(payment.amount, payment.currency)} />
                    <InfoItem icon={<FaReceipt />} label="Payment status" value={payment.status} />
                  </div>

                  <div className="p-booking-footer">
                    <span className="p-created-date">
                      Created: {formatDate(booking.createdAt)}
                    </span>

                    <div className="p-card-actions">
                      <button
                        type="button"
                        className="p-button p-button-light"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        View full details
                      </button>

                      <button
                        type="button"
                        className="p-button p-button-primary"
                        onClick={() => {
                          setSelectedBooking(null);
                          setSelectedReceipt(booking);
                        }}
                      >
                        <FaReceipt /> View / Print receipt
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {selectedBooking && (
        <BookingModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onReceipt={() => {
            setSelectedReceipt(selectedBooking);
            setSelectedBooking(null);
          }}
        />
      )}

      {selectedReceipt && (
        <ReceiptView
          booking={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
          onPrint={() => window.print()}
        />
      )}

      <footer className="p-footer p-no-print">
        <span>HomGo Painter Portal</span>
        <span>Keep customer and booking information confidential.</span>
      </footer>
    </main>
  );
}

function StatCard({ icon, label, value, tone }) {
  return (
    <article className="p-stat-card">
      <div className={`p-stat-icon p-tone-${tone}`}>{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function InfoItem({ icon, label, value, wide = false }) {
  return (
    <div className={`p-info-item ${wide ? "p-info-wide" : ""}`}>
      <span className="p-info-icon">{icon}</span>
      <div>
        <span className="p-info-label">{label}</span>
        <strong>{value || "Not provided"}</strong>
      </div>
    </div>
  );
}

function BookingModal({ booking, onClose, onReceipt }) {
  const customer = getCustomer(booking);
  const address = getAddress(booking);
  const payment = getPayment(booking);

  const fields = [
    ["Booking ID", getBookingId(booking)],
    ["Service", getService(booking)],
    ["Booking status", getBookingStatus(booking)],
    ["Customer name", customer.name],
    ["Customer phone", customer.phone],
    ["Customer email", customer.email],
    ["Full address", address.full],
    ["Area / locality", address.area],
    ["City", address.city],
    ["State", address.state],
    ["PIN code", address.pincode],
    ["Scheduled date", formatDate(booking.bookingDate || booking.scheduledDate || booking.appointmentDate)],
    ["Scheduled time", booking.bookingTime || booking.timeSlot || "Not provided"],
    ["Property type", booking.propertyType || "Not provided"],
    ["Area / size", booking.areaSize || booking.propertyArea || "Not provided"],
    ["Paint / material", booking.paintType || booking.paintBrand || "Not provided"],
    ["Rooms", booking.numberOfRooms ?? "Not provided"],
    ["Payment status", payment.status],
    ["Payment method", payment.method],
    ["Transaction ID", payment.transactionId || "Not provided"],
    ["Receipt number", payment.receiptNumber || "Not provided"],
    ["Amount", formatMoney(payment.amount, payment.currency)],
    ["Payment date", formatDateTime(payment.paidAt)],
    ["Booking created", formatDateTime(booking.createdAt)],
    ["Last updated", formatDateTime(booking.updatedAt)],
    ["Customer notes", booking.notes || booking.description || "Not provided"],
    ["Admin notes", booking.adminNotes || "Not provided"],
  ];

  return (
    <div
      className="p-modal-backdrop p-no-print"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="p-modal" role="dialog" aria-modal="true">
        <div className="p-modal-header">
          <div>
            <span className="p-eyebrow">BOOKING INFORMATION</span>
            <h2>Complete booking details</h2>
            <p>{getBookingId(booking)}</p>
          </div>
          <button type="button" className="p-icon-button" onClick={onClose} aria-label="Close">
            <FaTimes />
          </button>
        </div>

        <div className="p-modal-body">
          {fields.map(([label, value]) => (
            <div className="p-detail-row" key={label}>
              <span>{label}</span>
              <strong>{String(value || "Not provided")}</strong>
            </div>
          ))}
        </div>

        <div className="p-modal-actions">
          <button type="button" className="p-button p-button-light" onClick={onClose}>
            Close
          </button>
          <button type="button" className="p-button p-button-primary" onClick={onReceipt}>
            <FaReceipt /> Open receipt
          </button>
        </div>
      </section>
    </div>
  );
}

function ReceiptView({ booking, onClose, onPrint }) {
  const customer = getCustomer(booking);
  const address = getAddress(booking);
  const payment = getPayment(booking);

  const hasPaymentEvidence = Boolean(
    payment.receiptNumber ||
    payment.transactionId ||
    payment.paidAt ||
    normalise(payment.status) === "paid"
  );

  return (
    <div className="p-modal-backdrop p-no-print">
      <section className="p-receipt-modal" role="dialog" aria-modal="true">
        <div className="p-modal-header">
          <div>
            <span className="p-eyebrow">BOOKING DOCUMENT</span>
            <h2>Booking receipt / job sheet</h2>
            <p>Review the available details before printing.</p>
          </div>
          <button type="button" className="p-icon-button" onClick={onClose} aria-label="Close receipt">
            <FaTimes />
          </button>
        </div>

        <div className="p-receipt-scroll">
          <div className="p-print-receipt">
            <div className="p-receipt-brand">
              <div className="p-brand-icon"><FaPaintRoller /></div>
              <div>
                <h2>HomGo</h2>
                <p>Home painting services</p>
              </div>
              <div className="p-receipt-heading">
                <strong>BOOKING DOCUMENT</strong>
                <span>{getBookingId(booking)}</span>
              </div>
            </div>

            <div className="p-receipt-rule" />

            <ReceiptSection title="Booking details">
              <ReceiptRow label="Booking ID" value={getBookingId(booking)} />
              <ReceiptRow label="Service" value={getService(booking)} />
              <ReceiptRow label="Status" value={getBookingStatus(booking)} />
              <ReceiptRow label="Scheduled date" value={formatDate(booking.bookingDate || booking.scheduledDate || booking.appointmentDate)} />
              <ReceiptRow label="Scheduled time" value={booking.bookingTime || booking.timeSlot || "Not provided"} />
              <ReceiptRow label="Created on" value={formatDateTime(booking.createdAt)} />
            </ReceiptSection>

            <ReceiptSection title="Customer details">
              <ReceiptRow label="Customer" value={customer.name} />
              <ReceiptRow label="Phone" value={customer.phone || "Not provided"} />
              <ReceiptRow label="Email" value={customer.email || "Not provided"} />
            </ReceiptSection>

            <ReceiptSection title="Service location">
              <ReceiptRow label="Full address" value={address.full} />
              <ReceiptRow label="Area / locality" value={address.area || "Not provided"} />
              <ReceiptRow label="City / state" value={[address.city, address.state].filter(Boolean).join(", ") || "Not provided"} />
              <ReceiptRow label="PIN code" value={address.pincode || "Not provided"} />
            </ReceiptSection>

            <ReceiptSection title="Payment information">
              <ReceiptRow label="Amount" value={formatMoney(payment.amount, payment.currency)} />
              <ReceiptRow label="Payment status" value={payment.status} />
              <ReceiptRow label="Payment method" value={payment.method} />
              <ReceiptRow label="Receipt number" value={payment.receiptNumber || "Not provided"} />
              <ReceiptRow label="Transaction ID" value={payment.transactionId || "Not provided"} />
              <ReceiptRow label="Payment date" value={formatDateTime(payment.paidAt)} />
            </ReceiptSection>

            <div className="p-receipt-note">
              {hasPaymentEvidence
                ? "This document displays payment information returned by the HomGo system. Refer to the transaction record for payment verification."
                : "Booking job sheet only. Payment confirmation and an official payment receipt have not been verified by the available booking data."}
            </div>

            <div className="p-receipt-signatures">
              <div>
                <span>Customer acknowledgement</span>
                <div />
              </div>
              <div>
                <span>Service professional</span>
                <div />
              </div>
            </div>

            <p className="p-receipt-footer">
              HomGo · Please retain the booking ID for reference.
            </p>
          </div>
        </div>

        <div className="p-modal-actions p-no-print">
          <button type="button" className="p-button p-button-light" onClick={onClose}>
            Close
          </button>
          <button type="button" className="p-button p-button-primary" onClick={onPrint}>
            <FaPrint /> Print / Save as PDF
          </button>
        </div>
      </section>
    </div>
  );
}

function ReceiptSection({ title, children }) {
  return (
    <div className="p-receipt-section">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function ReceiptRow({ label, value }) {
  return (
    <div className="p-receipt-row">
      <span>{label}</span>
      <strong>{value || "Not provided"}</strong>
    </div>
  );
}
