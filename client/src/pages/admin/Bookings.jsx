
import { useEffect, useState } from "react";
import "./Bookings.css";

import {
  FaCalendarCheck,
  FaClock,
  FaSpinner,
  FaCheckCircle,
  FaTimesCircle,
  FaSearch,
  FaDownload,
  FaPlus,
  FaFilter,
  FaEye,
  FaPhoneAlt,
  FaWhatsapp,
  FaEdit,
  FaTrash,
  FaUserTie,
  FaTimes,
} from "react-icons/fa";

function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [painters, setPainters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [serviceFilter, setServiceFilter] = useState("All Services");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [viewingBooking, setViewingBooking] = useState(null);
  const [selectedPainterId, setSelectedPainterId] = useState("");
  const [assigningPainter, setAssigningPainter] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const [editingBooking, setEditingBooking] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    email: "",
    alternatePhone: "",
    property: "",
    bhk: "",
    propertyArea: "",
    status: "New Property",
    house: "",
    area: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    date: "",
    time: "",
    notes: "",
  });

  const getAdminToken = () =>
    localStorage.getItem("adminToken") ||
    sessionStorage.getItem("adminToken");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getAdminToken();

      const response = await fetch(
        "http://localhost:5000/api/bookings",
        {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to fetch bookings"
        );
      }

      setBookings(data.bookings || []);
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
      setError(
        "Unable to load bookings. Please check the backend server and admin login."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchPainters = async () => {
    try {
      const token = getAdminToken();

      const response = await fetch(
        "http://localhost:5000/api/painters",
        {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to fetch painters"
        );
      }

      setPainters(data.painters || []);
    } catch (error) {
      console.error("Failed to fetch painters:", error);
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchPainters();
  }, []);

  const filteredBookings = bookings.filter((booking) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      booking.bookingId?.toLowerCase().includes(search) ||
      booking.name?.toLowerCase().includes(search) ||
      booking.phone?.toLowerCase().includes(search);

    const matchesService =
      serviceFilter === "All Services" ||
      booking.service === serviceFilter;

    const matchesStatus =
      statusFilter === "All Status" ||
      booking.bookingStatus === statusFilter;

    return matchesSearch && matchesService && matchesStatus;
  });

  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Pending"
  ).length;

  const inProgressBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Assigned"
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Completed"
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Cancelled"
  ).length;

  const handleDelete = async (booking) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete booking ${booking.bookingId}?`
    );

    if (!confirmDelete) return;

    try {
      const token = getAdminToken();

      const response = await fetch(
        `http://localhost:5000/api/bookings/${booking._id}`,
        {
          method: "DELETE",
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || "Failed to delete booking");
        return;
      }

      setBookings((previousBookings) =>
        previousBookings.filter(
          (item) => item._id !== booking._id
        )
      );

      alert("Booking deleted successfully.");
    } catch (error) {
      console.error("Delete booking error:", error);
      alert("Failed to delete booking.");
    }
  };

  const handleView = (booking) => {
    setViewingBooking(booking);

    setSelectedPainterId(
      booking.painterId?._id ||
      booking.painterId ||
      ""
    );
  };

  const handleEdit = (booking) => {
    setEditError("");
    setEditingBooking(booking);

    setEditForm({
      name: booking.name || "",
      phone: booking.phone || "",
      email: booking.email || "",
      alternatePhone: booking.alternatePhone || "",
      property: booking.property || "",
      bhk: booking.bhk || "",
      propertyArea: String(booking.propertyArea ?? ""),
      status: booking.status || "New Property",
      house: booking.house || "",
      area: booking.area || "",
      landmark: booking.landmark || "",
      city: booking.city || "",
      state: booking.state || "",
      pincode: booking.pincode || "",
      date: booking.date || "",
      time: booking.time || "",
      notes: booking.notes || "",
    });
  };

  const handleEditFieldChange = (event) => {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();

    if (!editingBooking || savingEdit) return;

    if (!/^[6-9]\d{9}$/.test(editForm.phone.trim())) {
      setEditError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!/^[0-9]{6}$/.test(editForm.pincode.trim())) {
      setEditError("Enter a valid 6-digit pincode.");
      return;
    }

    if (
      !editForm.name.trim() ||
      !editForm.property.trim() ||
      !editForm.bhk.trim() ||
      !editForm.house.trim() ||
      !editForm.area.trim() ||
      !editForm.date.trim() ||
      !editForm.time.trim() ||
      !Number.isFinite(Number(editForm.propertyArea)) ||
      Number(editForm.propertyArea) < 1
    ) {
      setEditError("Please complete all required fields.");
      return;
    }

    const payload = {
      name: editForm.name.trim(),
      phone: editForm.phone.trim(),
      email: editForm.email.trim().toLowerCase(),
      alternatePhone: editForm.alternatePhone.trim(),
      property: editForm.property.trim(),
      bhk: editForm.bhk.trim(),
      propertyArea: Number(editForm.propertyArea),
      status: editForm.status,
      house: editForm.house.trim(),
      area: editForm.area.trim(),
      landmark: editForm.landmark.trim(),
      city: editForm.city.trim(),
      state: editForm.state.trim(),
      pincode: editForm.pincode.trim(),
      date: editForm.date.trim(),
      time: editForm.time.trim(),
      notes: editForm.notes.trim(),
    };

    try {
      setSavingEdit(true);
      setEditError("");

      const token = getAdminToken();

      const response = await fetch(
        `http://localhost:5000/api/bookings/${editingBooking._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? { Authorization: `Bearer ${token}` }
              : {}),
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to update booking."
        );
      }

      await fetchBookings();
      setEditingBooking(null);
      setViewingBooking(null);

      alert("Booking updated successfully.");
    } catch (error) {
      console.error("Edit booking error:", error);
      setEditError(
        error.message || "Failed to update booking."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  // Close booking details.
  const closeViewModal = () => {
    setViewingBooking(null);
    setSelectedPainterId("");
  };

  // Assign or change the painter for a booking.
  const handleAssignPainter = async () => {
    if (!viewingBooking) return;

    if (!selectedPainterId) {
      alert("Please select a painter.");
      return;
    }

    const currentPainterId = String(
      viewingBooking.painterId?._id ||
      viewingBooking.painterId ||
      ""
    );

    if (currentPainterId === String(selectedPainterId)) {
      alert("This painter is already assigned to this booking.");
      return;
    }

    try {
      setAssigningPainter(true);

      const token = getAdminToken();

      const response = await fetch(
        `http://localhost:5000/api/bookings/${viewingBooking._id}/painter`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? { Authorization: `Bearer ${token}` }
              : {}),
          },
          body: JSON.stringify({
            painterId: selectedPainterId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to assign painter."
        );
      }

      await fetchBookings();
      await fetchPainters();

      // Use the booking returned by the backend when available.
      const updatedBooking =
        data.booking ||
        {
          ...viewingBooking,
          painterId: selectedPainterId,
        };

      setViewingBooking(updatedBooking);
      setSelectedPainterId(
        updatedBooking.painterId?._id ||
        updatedBooking.painterId ||
        selectedPainterId
      );

      alert("Painter assigned successfully.");
    } catch (error) {
      console.error("Assign painter error:", error);
      alert(error.message || "Failed to assign painter.");
    } finally {
      setAssigningPainter(false);
    }
  };

  // Remove the assigned painter.
  const handleRemovePainter = async () => {
    if (!viewingBooking) return;

    const painterId =
      viewingBooking.painterId?._id ||
      viewingBooking.painterId;

    if (!painterId) {
      alert("No painter is currently assigned.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to remove the assigned painter?"
    );

    if (!confirmed) return;

    try {
      setAssigningPainter(true);

      const token = getAdminToken();

      const response = await fetch(
        `http://localhost:5000/api/bookings/${viewingBooking._id}/painter`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? { Authorization: `Bearer ${token}` }
              : {}),
          },
          body: JSON.stringify({
            painterId: null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to remove painter."
        );
      }

      // Clear the painter in the modal immediately.
      setViewingBooking((previous) =>
        previous
          ? {
              ...previous,
              ...(data.booking || {}),
              painterId: null,
              bookingStatus:
                previous.bookingStatus === "Assigned"
                  ? "Confirmed"
                  : previous.bookingStatus,
            }
          : null
      );

      setSelectedPainterId("");

      await fetchBookings();
      await fetchPainters();

      alert("Painter removed successfully.");
    } catch (error) {
      console.error("Remove painter error:", error);
      alert(error.message || "Failed to remove painter.");
    } finally {
      setAssigningPainter(false);
    }
  };

  // Update booking status.
  const handleStatusChange = async (booking, newStatus) => {
    if (!booking || newStatus === booking.bookingStatus) return;

    const hasPainter = Boolean(
      booking.painterId?._id || booking.painterId
    );

    if (newStatus === "Assigned" && !hasPainter) {
      alert(
        "Please assign a painter before marking this booking as Assigned."
      );
      return;
    }

    try {
      setUpdatingStatusId(booking._id);

      const token = getAdminToken();

      const response = await fetch(
        `http://localhost:5000/api/bookings/${booking._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? { Authorization: `Bearer ${token}` }
              : {}),
          },
          body: JSON.stringify({
            bookingStatus: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to update booking status."
        );
      }

      await fetchBookings();

      if (
        viewingBooking?._id === booking._id &&
        data.booking
      ) {
        setViewingBooking(data.booking);
      } else if (viewingBooking?._id === booking._id) {
        setViewingBooking((previous) =>
          previous
            ? { ...previous, bookingStatus: newStatus }
            : null
        );
      }

      await fetchPainters();

      alert(`Booking status changed to ${newStatus}.`);
    } catch (error) {
      console.error("Update booking status error:", error);
      alert(error.message || "Failed to update booking status.");
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // Call the customer.
  const handleCall = (phone) => {
    if (phone) {
      window.location.href = `tel:${phone}`;
    }
  };

  // Contact the customer through WhatsApp.
  const handleWhatsApp = (phone) => {
    const cleanPhone = phone?.replace(/\D/g, "");

    if (cleanPhone) {
      const internationalPhone = cleanPhone.startsWith("91")
        ? cleanPhone
        : `91${cleanPhone}`;

      window.open(
        `https://wa.me/${internationalPhone}`,
        "_blank",
        "noopener,noreferrer"
      );
    }
  };

  // Export bookings to CSV.
  const handleExportCSV = () => {
    if (bookings.length === 0) {
      alert("No bookings available to export.");
      return;
    }

    const headers = [
      "Booking ID",
      "Customer",
      "Phone",
      "Service",
      "Assigned Painter",
      "Painter Phone",
      "Property Area",
      "Date",
      "Time",
      "Status",
      "Estimated Cost",
    ];

    const rows = bookings.map((booking) => {
      const painter =
        booking.painterId &&
        typeof booking.painterId === "object"
          ? booking.painterId
          : null;

      return [
        booking.bookingId,
        booking.name,
        booking.phone,
        booking.service,
        painter?.name || "Not Assigned",
        painter?.phone || "",
        booking.propertyArea,
        booking.date,
        booking.time,
        booking.bookingStatus,
        booking.estimatedCost ?? "Custom Quote",
      ];
    });

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "homgo-bookings.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="bookings-page">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1>Booking Management</h1>
          <p>
            Manage customer bookings, assign painters, and track project
            progress.
          </p>
        </div>

        <div className="header-buttons">
          <button
            className="export-btn"
            onClick={handleExportCSV}
          >
            <FaDownload /> Export CSV
          </button>

          <button
            className="new-booking-btn"
            onClick={() =>
              alert("New booking creation will be added here.")
            }
          >
            <FaPlus /> New Booking
          </button>
        </div>
      </div>

      {/* Dashboard statistics */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">
            <FaCalendarCheck />
          </div>
          <div>
            <h2>{totalBookings}</h2>
            <span>Total Bookings</span>
          </div>
        </div>

        <div className="stat-card pending">
          <div className="stat-icon">
            <FaClock />
          </div>
          <div>
            <h2>{pendingBookings}</h2>
            <span>Pending</span>
          </div>
        </div>

        <div className="stat-card in-progress-card">
          <div className="stat-icon">
            <FaSpinner />
          </div>
          <div>
            <h2>{inProgressBookings}</h2>
            <span>In Progress</span>
          </div>
        </div>

        <div className="stat-card completed">
          <div className="stat-icon">
            <FaCheckCircle />
          </div>
          <div>
            <h2>{completedBookings}</h2>
            <span>Completed</span>
          </div>
        </div>

        <div className="stat-card cancelled">
          <div className="stat-icon">
            <FaTimesCircle />
          </div>
          <div>
            <h2>{cancelledBookings}</h2>
            <span>Cancelled</span>
          </div>
        </div>
      </div>

      {/* Search and filters */}
      <div className="filter-card">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search booking ID, customer or phone..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="filter-right">
          <select
            value={serviceFilter}
            onChange={(event) => setServiceFilter(event.target.value)}
          >
            <option value="All Services">All Services</option>
            <option value="Interior Painting">Interior Painting</option>
            <option value="Exterior Painting">Exterior Painting</option>
            <option value="Texture Painting">Texture Painting</option>
            <option value="Waterproofing">Waterproofing</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All Status">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Assigned">Assigned</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <button
            className="filter-btn"
            onClick={() => {
              setSearchTerm("");
              setServiceFilter("All Services");
              setStatusFilter("All Status");
            }}
          >
            <FaFilter /> Reset
          </button>
        </div>
      </div>

      {/* Bookings table */}
      <div className="table-card">
        <div className="table-header">
          <h2>Recent Bookings</h2>
          <span>
            Showing {filteredBookings.length} Records
          </span>
        </div>

        <div className="booking-table-wrapper">
          <table className="booking-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Service</th>
                <th>Property Area</th>
                <th>Date</th>
                <th>Assigned Painter</th>
                <th>Est. Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="empty-state">
                    <div className="empty-content">
                      <FaSpinner className="empty-icon" />
                      <h3>Loading Bookings...</h3>
                      <p>
                        Fetching bookings from the HomGo server.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={9} className="empty-state">
                    <div className="empty-content">
                      <FaTimesCircle className="empty-icon" />
                      <h3>Unable to Load Bookings</h3>
                      <p>{error}</p>
                      <button
                        className="filter-btn"
                        onClick={fetchBookings}
                      >
                        Try Again
                      </button>
                    </div>
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="empty-state">
                    <div className="empty-content">
                      <FaCalendarCheck className="empty-icon" />
                      <h3>No Bookings Found</h3>
                      <p>Customer bookings will appear here.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => {
                  const painter =
                    booking.painterId &&
                    typeof booking.painterId === "object"
                      ? booking.painterId
                      : null;

                  return (
                    <tr key={booking._id}>
                      <td>
                        <strong>#{booking.bookingId}</strong>
                      </td>

                      <td>
                        <div className="customer-box">
                          <div className="customer-avatar">
                            {booking.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <div>
                            <h4>{booking.name}</h4>
                            <span>{booking.phone}</span>
                          </div>
                        </div>
                      </td>

                      <td>{booking.service || "—"}</td>

                      <td>
                        {booking.propertyArea
                          ? `${Number(
                              booking.propertyArea
                            ).toLocaleString("en-IN")} sq.ft`
                          : "—"}
                      </td>

                      <td>{booking.date || "—"}</td>

                      {/* Assigned painter information */}
                      <td>
                        {painter?.name ? (
                          <div className="assigned-painter-cell">
                            <div className="painter-avatar">
                              {painter.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <strong>{painter.name}</strong>
                              <span>
                                {painter.phone || "Phone unavailable"}
                              </span>
                              <small>Assigned</small>
                            </div>
                          </div>
                        ) : (
                          <span className="not-assigned-badge">
                            Not Assigned
                          </span>
                        )}
                      </td>

                      <td>
                        {booking.estimatedCost !== null &&
                        booking.estimatedCost !== undefined
                          ? `₹${Number(
                              booking.estimatedCost
                            ).toLocaleString("en-IN")}`
                          : "Custom Quote"}
                      </td>

                      <td>
                        <select
                          className={`status-select ${(
                            booking.bookingStatus || "pending"
                          )
                            .toLowerCase()
                            .replace(/\s+/g, "-")}`}
                          value={booking.bookingStatus || "Pending"}
                          onChange={(event) =>
                            handleStatusChange(
                              booking,
                              event.target.value
                            )
                          }
                          disabled={updatingStatusId === booking._id}
                          title="Change booking status"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option
                            value="Assigned"
                            disabled={
                              !(booking.painterId?._id || booking.painterId)
                            }
                          >
                            Assigned
                          </option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>

                      <td>
                        <div className="action-buttons">
                          <button
                            className="view-btn"
                            title="View Booking"
                            onClick={() => handleView(booking)}
                          >
                            <FaEye />
                          </button>

                          <button
                            className="edit-btn"
                            title="Edit Booking"
                            onClick={() => handleEdit(booking)}
                          >
                            <FaEdit />
                          </button>

                          <button
                            className="call-btn"
                            title="Call Customer"
                            onClick={() => handleCall(booking.phone)}
                          >
                            <FaPhoneAlt />
                          </button>

                          <button
                            className="whatsapp-btn"
                            title="WhatsApp Customer"
                            onClick={() =>
                              handleWhatsApp(booking.phone)
                            }
                          >
                            <FaWhatsapp />
                          </button>

                          <button
                            className="delete-btn"
                            title="Delete Booking"
                            onClick={() => handleDelete(booking)}
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking details modal */}
      {viewingBooking && (
        <div
          className="booking-modal-overlay"
          onClick={closeViewModal}
        >
          <div
            className="booking-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="booking-modal-header">
              <div>
                <h2>Booking Details</h2>
                <span>#{viewingBooking.bookingId}</span>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={closeViewModal}
              >
                <FaTimes />
              </button>
            </div>

            {/* Customer information */}
            <div className="modal-section">
              <h3>Customer Information</h3>

              <div className="details-grid">
                <div className="detail-item">
                  <span>Customer Name</span>
                  <strong>{viewingBooking.name || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>Phone</span>
                  <strong>{viewingBooking.phone || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>Email</span>
                  <strong>{viewingBooking.email || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>Alternate Phone</span>
                  <strong>
                    {viewingBooking.alternatePhone || "—"}
                  </strong>
                </div>
              </div>

              <div className="modal-action-buttons">
                <button
                  type="button"
                  className="call-btn"
                  onClick={() => handleCall(viewingBooking.phone)}
                >
                  <FaPhoneAlt /> Call
                </button>

                <button
                  type="button"
                  className="whatsapp-btn"
                  onClick={() => handleWhatsApp(viewingBooking.phone)}
                >
                  <FaWhatsapp /> WhatsApp
                </button>
              </div>
            </div>

            {/* Service information */}
            <div className="modal-section">
              <h3>Service Information</h3>

              <div className="details-grid">
                <div className="detail-item">
                  <span>Service</span>
                  <strong>{viewingBooking.service || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>Property Type</span>
                  <strong>{viewingBooking.status || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>Property Description</span>
                  <strong>{viewingBooking.property || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>BHK</span>
                  <strong>{viewingBooking.bhk || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>Property Area</span>
                  <strong>
                    {viewingBooking.propertyArea
                      ? `${viewingBooking.propertyArea} sq.ft`
                      : "—"}
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Booking Date</span>
                  <strong>{viewingBooking.date || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>Preferred Time</span>
                  <strong>{viewingBooking.time || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>Booking Status</span>
                  <strong>
                    {viewingBooking.bookingStatus || "Pending"}
                  </strong>
                </div>
              </div>
            </div>

            {/* Address information */}
            <div className="modal-section">
              <h3>Property Address</h3>

              <div className="details-grid">
                <div className="detail-item">
                  <span>House / Flat</span>
                  <strong>{viewingBooking.house || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>Area</span>
                  <strong>{viewingBooking.area || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>Landmark</span>
                  <strong>{viewingBooking.landmark || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>City</span>
                  <strong>{viewingBooking.city || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>State</span>
                  <strong>{viewingBooking.state || "—"}</strong>
                </div>

                <div className="detail-item">
                  <span>Pincode</span>
                  <strong>{viewingBooking.pincode || "—"}</strong>
                </div>
              </div>
            </div>

            {/* Painter assignment */}
            <div className="modal-section">
              <h3>
                <FaUserTie /> Painter Assignment
              </h3>

              {viewingBooking.painterId &&
              typeof viewingBooking.painterId === "object" ? (
                <div className="assigned-painter-card">
                  <div className="painter-avatar">
                    {viewingBooking.painterId.name
                      ?.charAt(0)
                      ?.toUpperCase()}
                  </div>

                  <div>
                    <strong>
                      {viewingBooking.painterId.name || "Assigned Painter"}
                    </strong>
                    <p>
                      {viewingBooking.painterId.phone ||
                        "Phone unavailable"}
                    </p>
                    <span>Currently assigned</span>
                  </div>
                </div>
              ) : (
                <p className="not-assigned-message">
                  No painter is currently assigned to this booking.
                </p>
              )}

              <div className="painter-change-box">
                <label htmlFor="booking-painter-select">
                  {viewingBooking.painterId
                    ? "Change Painter"
                    : "Select Painter"}
                </label>

                <div className="painter-select-row">
                  <select
                    id="booking-painter-select"
                    value={selectedPainterId}
                    onChange={(event) =>
                      setSelectedPainterId(event.target.value)
                    }
                  >
                    <option value="">Select a painter</option>

                    {painters
                      .filter((painter) => {
                        const painterId = String(
                          painter._id || painter.id || ""
                        );

                        const currentId = String(
                          viewingBooking.painterId?._id ||
                            viewingBooking.painterId?.id ||
                            viewingBooking.painterId ||
                            ""
                        );

                        const isActive =
                          String(painter.status || "").toLowerCase() ===
                          "active";

                        const availableSlots = Number(
                          painter.availableSlots ?? 5
                        );

                        return (
                          painterId &&
                          isActive &&
                          (painterId === currentId || availableSlots > 0)
                        );
                      })
                      .map((painter) => {
                        const painterId = String(
                          painter._id || painter.id
                        );

                        return (
                          <option key={painterId} value={painterId}>
                            {painter.name || "Unnamed Painter"} —{" "}
                            {painter.phone || "Phone unavailable"}
                          </option>
                        );
                      })}
                  </select>

                  <button
                    type="button"
                    className="assign-painter-btn"
                    onClick={handleAssignPainter}
                    disabled={assigningPainter || !selectedPainterId}
                  >
                    {assigningPainter
                      ? "Updating..."
                      : viewingBooking.painterId
                        ? "Change Painter"
                        : "Assign Painter"}
                  </button>
                </div>

                {(viewingBooking.painterId?._id ||
                  viewingBooking.painterId) && (
                  <button
                    type="button"
                    className="remove-painter-btn"
                    onClick={handleRemovePainter}
                    disabled={assigningPainter}
                  >
                    {assigningPainter ? "Removing..." : "Remove Painter"}
                  </button>
                )}
              </div>
            </div>

            {/* Additional information */}
            <div className="modal-section">
              <h3>Additional Information</h3>

              <div className="details-grid">
                <div className="detail-item">
                  <span>Estimated Cost</span>
                  <strong>
                    {viewingBooking.estimatedCost != null
                      ? `₹${Number(
                          viewingBooking.estimatedCost
                        ).toLocaleString("en-IN")}`
                      : "Custom Quote"}
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Notes</span>
                  <strong>{viewingBooking.notes || "No notes"}</strong>
                </div>
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="modal-close-footer-btn"
                onClick={closeViewModal}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit booking modal */}
      {editingBooking && (
        <div
          className="booking-modal-overlay"
          onClick={() => {
            if (!savingEdit) setEditingBooking(null);
          }}
        >
          <div
            className="booking-modal edit-booking-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="booking-modal-header">
              <div>
                <h2>Edit Booking</h2>
                <span>#{editingBooking.bookingId}</span>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                disabled={savingEdit}
                onClick={() => setEditingBooking(null)}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              {editError && (
                <div className="edit-error-message">
                  {editError}
                </div>
              )}

              <div className="modal-section">
                <h3>Customer Information</h3>

                <div className="edit-form-grid">
                  <label>
                    Customer Name *
                    <input
                      type="text"
                      name="name"
                      value={editForm.name}
                      onChange={handleEditFieldChange}
                      required
                    />
                  </label>

                  <label>
                    Phone *
                    <input
                      type="tel"
                      name="phone"
                      value={editForm.phone}
                      onChange={handleEditFieldChange}
                      inputMode="numeric"
                      maxLength={10}
                      required
                    />
                  </label>

                  <label>
                    Email
                    <input
                      type="email"
                      name="email"
                      value={editForm.email}
                      onChange={handleEditFieldChange}
                    />
                  </label>

                  <label>
                    Alternate Phone
                    <input
                      type="tel"
                      name="alternatePhone"
                      value={editForm.alternatePhone}
                      onChange={handleEditFieldChange}
                      maxLength={15}
                    />
                  </label>
                </div>
              </div>

              <div className="modal-section">
                <h3>Property Information</h3>

                <div className="edit-form-grid">
                  <label>
                    Property Type *
                    <select
                      name="status"
                      value={editForm.status}
                      onChange={handleEditFieldChange}
                      required
                    >
                      <option value="New Property">New Property</option>
                      <option value="Existing Property">
                        Existing Property
                      </option>
                    </select>
                  </label>

                  <label>
                    Property Description *
                    <input
                      type="text"
                      name="property"
                      value={editForm.property}
                      onChange={handleEditFieldChange}
                      required
                    />
                  </label>

                  <label>
                    BHK *
                    <input
                      type="text"
                      name="bhk"
                      value={editForm.bhk}
                      onChange={handleEditFieldChange}
                      required
                    />
                  </label>

                  <label>
                    Property Area (sq.ft) *
                    <input
                      type="number"
                      name="propertyArea"
                      value={editForm.propertyArea}
                      onChange={handleEditFieldChange}
                      min="1"
                      required
                    />
                  </label>
                </div>
              </div>

              <div className="modal-section">
                <h3>Address Information</h3>

                <div className="edit-form-grid">
                  <label>
                    House / Flat *
                    <input
                      type="text"
                      name="house"
                      value={editForm.house}
                      onChange={handleEditFieldChange}
                      required
                    />
                  </label>

                  <label>
                    Area *
                    <input
                      type="text"
                      name="area"
                      value={editForm.area}
                      onChange={handleEditFieldChange}
                      required
                    />
                  </label>

                  <label>
                    Landmark
                    <input
                      type="text"
                      name="landmark"
                      value={editForm.landmark}
                      onChange={handleEditFieldChange}
                    />
                  </label>

                  <label>
                    City
                    <input
                      type="text"
                      name="city"
                      value={editForm.city}
                      onChange={handleEditFieldChange}
                    />
                  </label>

                  <label>
                    State
                    <input
                      type="text"
                      name="state"
                      value={editForm.state}
                      onChange={handleEditFieldChange}
                    />
                  </label>

                  <label>
                    Pincode *
                    <input
                      type="text"
                      name="pincode"
                      value={editForm.pincode}
                      onChange={handleEditFieldChange}
                      inputMode="numeric"
                      maxLength={6}
                      required
                    />
                  </label>
                </div>
              </div>

              <div className="modal-section">
                <h3>Schedule and Notes</h3>

                <div className="edit-form-grid">
                  <label>
                    Booking Date *
                    <input
                      type="date"
                      name="date"
                      value={editForm.date}
                      onChange={handleEditFieldChange}
                      required
                    />
                  </label>

                  <label>
                    Preferred Time *
                    <input
                      type="text"
                      name="time"
                      value={editForm.time}
                      onChange={handleEditFieldChange}
                      required
                    />
                  </label>

                  <label className="full-width">
                    Notes
                    <textarea
                      name="notes"
                      value={editForm.notes}
                      onChange={handleEditFieldChange}
                      rows={3}
                    />
                  </label>
                </div>
              </div>

              <div className="booking-modal-footer">
                <button
                  type="button"
                  className="modal-close-footer-btn"
                  onClick={() => setEditingBooking(null)}
                  disabled={savingEdit}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="assign-painter-btn"
                  disabled={savingEdit}
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Bookings;
