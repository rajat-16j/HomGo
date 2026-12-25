import { useCallback, useEffect, useState } from "react";
import API_URL from "../../config/api";
import "./Painters.css";

const API = API_URL;

const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  password: "",
  address: "",
  status: "Active",
};

function getAdminHeaders() {
  const possibleKeys = [
    "adminToken",
    "token",
    "authToken",
    "accessToken",
  ];

  let token = null;

  for (const key of possibleKeys) {
    token =
      localStorage.getItem(key) ||
      sessionStorage.getItem(key);

    if (token) break;
  }

  if (!token) {
    throw new Error(
      "Admin token not found. Log out and sign in again."
    );
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...getAdminHeaders(),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 || response.status === 403) {
    throw new Error(
      data.message ||
        "Authentication failed. Please log out and sign in again."
    );
  }

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

function getPainterId(booking) {
  const painter =
    booking.painterId ??
    booking.assignedPainter ??
    booking.painter;

  if (painter && typeof painter === "object") {
    return painter._id || painter.id || "";
  }

  return painter || "";
}

function getBookingStatus(booking) {
  return String(
    booking.bookingStatus || booking.status || "Pending"
  );
}

function isActiveBooking(booking) {
  return !["completed", "cancelled", "rejected"].includes(
    getBookingStatus(booking).toLowerCase()
  );
}

function Painters() {
  const [painters, setPainters] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [mode, setMode] = useState("");
  const [selectedPainter, setSelectedPainter] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState("");

  const loadPainters = useCallback(async () => {
    const data = await apiRequest("/painters");
    setPainters(data.painters || []);
  }, []);

  const loadBookings = useCallback(async () => {
    const data = await apiRequest("/bookings");
    setBookings(data.bookings || []);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        loadPainters(),
        loadBookings(),
      ]);

      const painterResult = results[0];
      const bookingResult = results[1];

      if (painterResult.status === "rejected") {
        throw painterResult.reason;
      }

      if (bookingResult.status === "rejected") {
        console.error(
          "Could not load bookings:",
          bookingResult.reason
        );
      }
    } catch (err) {
      setError(err.message || "Unable to load painters.");
    } finally {
      setLoading(false);
    }
  }, [loadPainters, loadBookings]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const bookingsFor = (painter) =>
    bookings.filter((booking) => {
      const assignedId = getPainterId(booking);

      return (
        String(assignedId) === String(painter?._id) &&
        isActiveBooking(booking)
      );
    });

  const openAdd = () => {
    setSelectedPainter(null);
    setFormData({ ...EMPTY_FORM });
    setMode("add");
  };

  const openView = async (painter) => {
    setSelectedPainter(painter);
    setMode("view");
    setBookingsLoading(true);
    setBookingsError("");

    try {
      await loadBookings();
    } catch (err) {
      setBookingsError(
        err.message || "Unable to load assigned bookings."
      );
    } finally {
      setBookingsLoading(false);
    }
  };

  const openEdit = (painter) => {
    setSelectedPainter(painter);
    setFormData({
      name: painter.name || "",
      phone: painter.phone || "",
      email: painter.email || "",
      password: "",
      address: painter.address || "",
      status: painter.status || "Active",
    });
    setMode("edit");
  };

  const changeField = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const savePainter = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const editing = mode === "edit";
      const path = editing
        ? `/painters/${selectedPainter._id}`
        : "/painters";

      const data = await apiRequest(path, {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(formData),
      });

      if (!data.painter) {
        throw new Error("The server did not return the saved painter.");
      }

      setPainters((previous) =>
        editing
          ? previous.map((painter) =>
              painter._id === data.painter._id
                ? data.painter
                : painter
            )
          : [data.painter, ...previous]
      );

      setMode("");
      await loadData();
      alert(editing ? "Painter updated successfully." : "Painter added successfully.");
    } catch (err) {
      alert(err.message || "Could not save painter.");
    } finally {
      setSaving(false);
    }
  };

  const updateApproval = async (painter, approvalStatus) => {
    try {
      const data = await apiRequest(
        `/painters/${painter._id}/approval`,
        {
          method: "PATCH",
          body: JSON.stringify({ approvalStatus }),
        }
      );

      if (!data.painter) {
        throw new Error("The server did not return the updated painter.");
      }

      setPainters((previous) =>
        previous.map((item) =>
          item._id === painter._id ? data.painter : item
        )
      );

      setSelectedPainter(data.painter);
      alert(`Painter ${approvalStatus.toLowerCase()} successfully.`);
    } catch (err) {
      alert(err.message || "Could not update painter approval.");
    }
  };

  const renderCapacity = (jobs) => (
    <div className="availability-dots">
      {[0, 1, 2, 3, 4].map((index) => (
        <span
          key={index}
          className={`job-dot ${
            index < jobs ? "occupied" : "available-dot"
          }`}
        />
      ))}
    </div>
  );

  const selectedBookings = selectedPainter
    ? bookingsFor(selectedPainter)
    : [];

  return (
    <div className="painters-page">
      <div className="painters-header">
        <div>
          <h1>Painters</h1>
          <p>Manage painters, capacity and assigned bookings.</p>
        </div>

        <button
          type="button"
          className="add-painter-btn"
          onClick={openAdd}
        >
          + Add Painter
        </button>
      </div>

      {loading && (
        <div className="painters-message">Loading painters...</div>
      )}

      {!loading && error && (
        <div className="painters-error">
          <p>{error}</p>
          <button type="button" onClick={loadData}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && painters.length === 0 && (
        <div className="painters-message">
          No painters found. Click “Add Painter” to create one.
        </div>
      )}

      {!loading && !error && painters.length > 0 && (
        <div className="painters-grid">
          {painters.map((painter) => {
            const jobs = bookingsFor(painter).length;
            const slots = Math.max(0, 5 - jobs);

            return (
              <article className="painter-card" key={painter._id}>
                <div className="painter-avatar">
                  {painter.name?.charAt(0)?.toUpperCase() || "P"}
                </div>

                <h3>{painter.name || "Unnamed Painter"}</h3>
                <p>{painter.email || "Painter"}</p>

                <div className="painter-info">
                  <span>Phone</span>
                  <strong>{painter.phone || "—"}</strong>
                </div>

                <div className="painter-info">
                  <span>Status</span>
                  <strong
                    className={
                      painter.status === "Active"
                        ? "active-status"
                        : "inactive-status"
                    }
                  >
                    {painter.status || "Pending"}
                  </strong>
                </div>

                <div className="painter-availability">
                  <div className="availability-header">
                    <span>Availability</span>
                    <strong>{jobs}/5 Jobs</strong>
                  </div>

                  {renderCapacity(jobs)}

                  <div className="availability-text">
                    {slots === 0
                      ? "Fully occupied"
                      : `${slots} slot${slots === 1 ? "" : "s"} available`}
                  </div>
                </div>

                <div className="painter-actions">
                  <button
                    type="button"
                    className="view-btn"
                    onClick={() => openView(painter)}
                  >
                    View
                  </button>

                  <button
                    type="button"
                    className="edit-btn"
                    onClick={() => openEdit(painter)}
                  >
                    Edit
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {(mode === "add" || mode === "edit") && (
        <div
          className="painter-modal-overlay"
          onClick={() => setMode("")}
        >
          <div
            className="painter-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="painter-modal-header">
              <div>
                <h2>{mode === "add" ? "Add Painter" : "Edit Painter"}</h2>
                <p>Enter the painter's details below.</p>
              </div>

              <button
                type="button"
                className="painter-modal-close"
                onClick={() => setMode("")}
              >
                ×
              </button>
            </div>

            <form onSubmit={savePainter}>
              {[
                ["name", "Full Name", "text"],
                ["phone", "Phone Number", "tel"],
                ["email", "Email Address", "email"],
                ["password", "Password", "password"],
              ].map(([name, label, type]) => (
                <div className="painter-form-group" key={name}>
                  <label htmlFor={`painter-${name}`}>{label}</label>
                  <input
                    id={`painter-${name}`}
                    name={name}
                    type={type}
                    value={formData[name]}
                    onChange={changeField}
                    required={
                      name === "name" ||
                      name === "phone" ||
                      (name === "password" && mode === "add")
                    }
                    autoComplete={
                      name === "password" ? "new-password" : "off"
                    }
                  />
                </div>
              ))}

              <div className="painter-form-group">
                <label htmlFor="painter-address">Address</label>
                <textarea
                  id="painter-address"
                  name="address"
                  rows={3}
                  value={formData.address}
                  onChange={changeField}
                />
              </div>

              {mode === "edit" && (
                <div className="painter-form-group">
                  <label htmlFor="painter-status">Status</label>
                  <select
                    id="painter-status"
                    name="status"
                    value={formData.status}
                    onChange={changeField}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
              )}

              <div className="painter-form-actions">
                <button
                  type="button"
                  className="painter-cancel-btn"
                  onClick={() => setMode("")}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="painter-save-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Painter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {mode === "view" && selectedPainter && (
        <div
          className="painter-modal-overlay"
          onClick={() => setMode("")}
        >
          <div
            className="painter-modal painter-view-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="painter-modal-header">
              <div>
                <h2>Painter Details</h2>
                <p>{selectedPainter.name}</p>
              </div>

              <button
                type="button"
                className="painter-modal-close"
                onClick={() => setMode("")}
              >
                ×
              </button>
            </div>

            <div className="painter-view-profile">
              <div className="painter-view-avatar">
                {selectedPainter.name?.charAt(0)?.toUpperCase() || "P"}
              </div>
              <div>
                <h3>{selectedPainter.name}</h3>
                <span>{selectedPainter.status || "Pending"}</span>
              </div>
            </div>

            <div className="painter-view-details">
              {[
                ["Phone", selectedPainter.phone],
                ["Email", selectedPainter.email],
                ["Address", selectedPainter.address],
                ["Status", selectedPainter.status],
                ["Active Jobs", `${selectedBookings.length}/5`],
                ["Available Slots", Math.max(0, 5 - selectedBookings.length)],
              ].map(([label, value]) => (
                <div className="painter-view-detail" key={label}>
                  <span>{label}</span>
                  <strong>{value || "—"}</strong>
                </div>
              ))}
            </div>

            <div className="painter-view-capacity">
              <div className="availability-header">
                <span>Job Capacity</span>
                <strong>{selectedBookings.length}/5</strong>
              </div>
              {renderCapacity(selectedBookings.length)}
              <div className="availability-text">
                {Math.max(0, 5 - selectedBookings.length)} slots available
              </div>
            </div>

            <section className="painter-assigned-bookings">
              <div className="painter-bookings-heading">
                <h3>Assigned Bookings</h3>
                <span>{selectedBookings.length}</span>
              </div>

              {bookingsLoading && (
                <p className="painter-bookings-message">
                  Loading assigned bookings...
                </p>
              )}

              {!bookingsLoading && bookingsError && (
                <p className="painter-bookings-error">
                  {bookingsError}
                  <button
                    type="button"
                    onClick={async () => {
                      setBookingsLoading(true);
                      setBookingsError("");
                      try {
                        await loadBookings();
                      } catch (err) {
                        setBookingsError(err.message);
                      } finally {
                        setBookingsLoading(false);
                      }
                    }}
                  >
                    Retry
                  </button>
                </p>
              )}

              {!bookingsLoading &&
                !bookingsError &&
                selectedBookings.length === 0 && (
                  <p className="painter-bookings-message">
                    No active bookings assigned to this painter.
                  </p>
                )}

              {!bookingsLoading &&
                !bookingsError &&
                selectedBookings.map((booking) => (
                  <article
                    className="painter-booking-card"
                    key={booking._id}
                  >
                    <div className="painter-booking-top">
                      <strong>
                        Booking #{booking.bookingId || booking._id}
                      </strong>
                      <span className="painter-booking-status">
                        {getBookingStatus(booking)}
                      </span>
                    </div>

                    <div className="painter-booking-grid">
                      <div>
                        <span>Customer</span>
                        <strong>{booking.name || booking.customerName || "—"}</strong>
                      </div>
                      <div>
                        <span>Phone</span>
                        <strong>{booking.phone || booking.customerPhone || "—"}</strong>
                      </div>
                      <div>
                        <span>Service</span>
                        <strong>
                          {booking.service || booking.serviceId?.name || "—"}
                        </strong>
                      </div>
                      <div>
                        <span>Date</span>
                        <strong>{booking.date || booking.bookingDate || "—"}</strong>
                      </div>
                    </div>

                    <div className="painter-booking-address">
                      <span>Address</span>
                      <p>
                        {[
                          booking.house,
                          booking.area,
                          booking.landmark,
                          booking.city,
                          booking.state,
                          booking.pincode,
                        ].filter(Boolean).join(", ") || "—"}
                      </p>
                    </div>
                  </article>
                ))}
            </section>

            <div className="painter-form-actions">
              <button
                type="button"
                className="painter-cancel-btn"
                onClick={() => setMode("")}
              >
                Close
              </button>

              <button
                type="button"
                className="painter-save-btn"
                onClick={() => openEdit(selectedPainter)}
              >
                Edit Painter
              </button>

              <button
                type="button"
                className="painter-save-btn"
                onClick={() => updateApproval(selectedPainter, "Approved")}
              >
                Approve
              </button>

              <button
                type="button"
                className="painter-cancel-btn"
                onClick={() => updateApproval(selectedPainter, "Rejected")}
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Painters;