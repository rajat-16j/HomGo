
import "./Enquiries.css";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  FaEnvelope,
  FaClock,
  FaPhoneAlt,
  FaCheckCircle,
  FaDownload,
  FaSearch,
  FaEye,
  FaExchangeAlt,
  FaTrash,
} from "react-icons/fa";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const STATUSES = [
  "Pending",
  "Contacted",
  "Inspection Scheduled",
  "Quotation Sent",
  "Converted",
  "Cancelled",
];

const SERVICES = [
  "Interior Painting",
  "Exterior Painting",
  "Texture Painting",
  "Waterproofing",
  "Wall Putty & POP",
  "Wood & Metal Coating",
  "False Ceiling Painting",
];

function getAdminToken() {
  // Support common storage keys used by admin login implementations.
  const keys = ["adminToken", "admin_token", "token"];

  for (const key of keys) {
    const token =
      localStorage.getItem(key) || sessionStorage.getItem(key);

    if (token) return token;
  }

  return "";
}

function formatDate(date) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(data, fallback) {
  return data?.message || fallback;
}

function Enquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    contacted: 0,
    converted: 0,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [serviceFilter, setServiceFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [busyId, setBusyId] = useState("");

  const pageSize = 10;

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = getAdminToken();

      if (!token) {
        throw new Error(
          "Admin token not found. Please log in to your admin account."
        );
      }

      const params = new URLSearchParams({
        search,
        status: statusFilter,
        service: serviceFilter,
        sort,
        page: String(page),
        limit: String(pageSize),
      });

      const response = await fetch(
        `${API_URL}/enquiries?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Failed to fetch enquiries.")
        );
      }

      setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);

      setStats(
        data.stats || {
          total: 0,
          pending: 0,
          contacted: 0,
          converted: 0,
        }
      );

      setPagination(
        data.pagination || {
          total: 0,
          pages: 1,
        }
      );
    } catch (err) {
      setError(err.message || "Unable to load enquiries.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, serviceFilter, sort, page]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, serviceFilter, sort]);

  const pageCount = Math.max(1, pagination.pages || 1);

  const displayedStats = useMemo(
    () => [
      {
        title: "Total Enquiries",
        value: stats.total ?? 0,
        icon: <FaEnvelope />,
        color: "total",
      },
      {
        title: "Pending",
        value: stats.pending ?? 0,
        icon: <FaClock />,
        color: "pending",
      },
      {
        title: "Contacted",
        value: stats.contacted ?? 0,
        icon: <FaPhoneAlt />,
        color: "contacted",
      },
      {
        title: "Converted",
        value: stats.converted ?? 0,
        icon: <FaCheckCircle />,
        color: "converted",
      },
    ],
    [stats]
  );

  const exportCSV = async () => {
    try {
      const token = getAdminToken();

      if (!token) {
        throw new Error("Please log in to your admin account.");
      }

      // Fetch all matching records, not just the visible page.
      const params = new URLSearchParams({
        search,
        status: statusFilter,
        service: serviceFilter,
        sort,
        page: "1",
        limit: "100",
      });

      const response = await fetch(
        `${API_URL}/enquiries?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Could not export enquiries.")
        );
      }

      const allRows = Array.isArray(data.enquiries)
        ? [...data.enquiries]
        : [];

      // Fetch subsequent pages when more matching records exist.
      const totalPages = data.pagination?.pages || 1;

      for (let currentPage = 2; currentPage <= totalPages; currentPage++) {
        const nextParams = new URLSearchParams({
          search,
          status: statusFilter,
          service: serviceFilter,
          sort,
          page: String(currentPage),
          limit: "100",
        });

        const nextResponse = await fetch(
          `${API_URL}/enquiries?${nextParams.toString()}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const nextData = await nextResponse.json().catch(() => ({}));

        if (!nextResponse.ok) {
          throw new Error("Some enquiries could not be exported.");
        }

        if (Array.isArray(nextData.enquiries)) {
          allRows.push(...nextData.enquiries);
        }
      }

      const columns = [
        ["Enquiry ID", (item) => item._id],
        ["Name", (item) => item.name],
        ["Phone", (item) => item.phone],
        ["Email", (item) => item.email],
        ["Service", (item) => item.service],
        ["Requirement", (item) => item.requirement],
        ["Status", (item) => item.status],
        ["Date", (item) => formatDate(item.createdAt)],
      ];

      const escapeCSV = (value) => {
        let text = String(value ?? "");

        // Prevent spreadsheet formula injection.
        if (/^[\s]*[=+\-@]/.test(text)) {
          text = `'${text}`;
        }

        return `"${text.replace(/"/g, '""')}"`;
      };

      const csv = [
        columns.map(([heading]) => escapeCSV(heading)).join(","),
        ...allRows.map((item) =>
          columns
            .map(([, getValue]) => escapeCSV(getValue(item)))
            .join(",")
        ),
      ].join("\r\n");

      const blob = new Blob(["\uFEFF", csv], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `homgo-enquiries-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      setNotice(`${allRows.length} enquiries exported successfully.`);
    } catch (err) {
      setError(err.message || "Unable to export enquiries.");
    }
  };

  const updateStatus = async (enquiry, nextStatus) => {
    if (nextStatus === enquiry.status) return;

    setBusyId(enquiry._id);
    setError("");
    setNotice("");

    try {
      const token = getAdminToken();

      if (!token) {
        throw new Error("Please log in to your admin account.");
      }

      const response = await fetch(
        `${API_URL}/enquiries/${enquiry._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Failed to update enquiry status.")
        );
      }

      setNotice("Enquiry status updated successfully.");
      await fetchEnquiries();

      if (selectedEnquiry?._id === enquiry._id) {
        setSelectedEnquiry(data.enquiry || { ...enquiry, status: nextStatus });
      }
    } catch (err) {
      setError(err.message || "Unable to update status.");
    } finally {
      setBusyId("");
    }
  };

  const deleteEnquiry = async (enquiry) => {
    const confirmed = window.confirm(
      `Delete the enquiry from ${enquiry.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setBusyId(enquiry._id);
    setError("");
    setNotice("");

    try {
      const token = getAdminToken();

      if (!token) {
        throw new Error("Please log in to your admin account.");
      }

      const response = await fetch(
        `${API_URL}/enquiries/${enquiry._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Failed to delete enquiry.")
        );
      }

      if (selectedEnquiry?._id === enquiry._id) {
        setSelectedEnquiry(null);
      }

      setNotice("Enquiry deleted successfully.");

      if (enquiries.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchEnquiries();
      }
    } catch (err) {
      setError(err.message || "Unable to delete enquiry.");
    } finally {
      setBusyId("");
    }
  };

  const openDetails = async (enquiry) => {
    setSelectedEnquiry(enquiry);
  };

  const convertToBooking = (enquiry) => {
    // This only marks the enquiry as Converted. It does not create
    // a booking record because the booking API requires its own fields.
    const confirmed = window.confirm(
      `Mark ${enquiry.name}'s enquiry as Converted? This will not create a booking record.`
    );

    if (confirmed) {
      updateStatus(enquiry, "Converted");
    }
  };

  return (
    <div className="enquiries-page">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1>Customer Enquiries</h1>
          <p>
            Manage customer enquiries, schedule inspections
            and convert enquiries into bookings.
          </p>
        </div>

        <button
          className="export-btn"
          onClick={exportCSV}
          type="button"
        >
          <FaDownload />
          Export CSV
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div className="enquiry-message error" role="alert">
          {error}
        </div>
      )}

      {notice && !error && (
        <div className="enquiry-message success" role="status">
          {notice}
        </div>
      )}

      {/* Statistics */}
      <div className="enquiry-stats">
        {displayedStats.map((item) => (
          <div className="stat-card" key={item.title}>
            <div className={`stat-icon ${item.color}`}>
              {item.icon}
            </div>

            <div>
              <h2>{item.value}</h2>
              <span>{item.title}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Search and filters */}
      <div className="enquiry-toolbar">
        <div className="search-box">
          <FaSearch className="search-icon" />

          <input
            type="text"
            placeholder="Search by customer, phone, email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="toolbar-actions">
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All Status</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            value={serviceFilter}
            onChange={(event) => setServiceFilter(event.target.value)}
            aria-label="Filter by service"
          >
            <option value="">All Services</option>
            {SERVICES.map((service) => (
              <option key={service} value={service}>
                {service}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort enquiries"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Enquiries table */}
      <div className="table-card">
        <div className="table-responsive">
          <table className="enquiry-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>City</th>
                <th>Service</th>
                <th>Budget</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: "center", padding: 28 }}>
                    Loading enquiries...
                  </td>
                </tr>
              ) : enquiries.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: "center", padding: 28 }}>
                    No enquiries found.
                  </td>
                </tr>
              ) : (
                enquiries.map((item) => (
                  <tr key={item._id}>
                    <td>
                      {item._id
                        ? `ENQ-${item._id.slice(-6).toUpperCase()}`
                        : "—"}
                    </td>

                    <td>
                      <div className="customer-info">
                        <h4>{item.name || "—"}</h4>
                        <span>{item.email || "No email provided"}</span>
                      </div>
                    </td>

                    <td>{item.phone || "—"}</td>

                    {/* The current enquiry schema doesn't collect city. */}
                    <td>—</td>

                    <td>{item.service || "—"}</td>

                    {/* The current enquiry schema doesn't collect budget. */}
                    <td>—</td>

                    <td>{formatDate(item.createdAt)}</td>

                    <td>
                      <select
                        className={`status-select status ${String(item.status || "Pending")
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                        value={item.status || "Pending"}
                        onChange={(event) =>
                          updateStatus(item, event.target.value)
                        }
                        disabled={busyId === item._id}
                        aria-label={`Update status for ${item.name}`}
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="view-btn"
                          title="View Details"
                          aria-label={`View ${item.name}'s enquiry`}
                          type="button"
                          onClick={() => openDetails(item)}
                        >
                          <FaEye />
                        </button>

                        <a
                          href={`tel:${item.phone || ""}`}
                          className="call-btn"
                          title="Call Customer"
                          aria-label={`Call ${item.name}`}
                        >
                          <FaPhoneAlt />
                        </a>

                        <button
                          className="convert-btn"
                          title="Mark as Converted"
                          aria-label={`Mark ${item.name}'s enquiry as converted`}
                          type="button"
                          disabled={
                            busyId === item._id ||
                            item.status === "Converted"
                          }
                          onClick={() => convertToBooking(item)}
                        >
                          <FaExchangeAlt />
                        </button>

                        <button
                          className="delete-btn"
                          title="Delete Enquiry"
                          aria-label={`Delete ${item.name}'s enquiry`}
                          type="button"
                          disabled={busyId === item._id}
                          onClick={() => deleteEnquiry(item)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button
          type="button"
          disabled={loading || page <= 1}
          onClick={() => setPage((current) => Math.max(1, current - 1))}
        >
          Previous
        </button>

        <button type="button" className="active-page" disabled>
          {page}
        </button>

        <span>
          of {pageCount}
        </span>

        <button
          type="button"
          disabled={loading || page >= pageCount}
          onClick={() =>
            setPage((current) => Math.min(pageCount, current + 1))
          }
        >
          Next
        </button>
      </div>

      {/* Enquiry details */}
      {selectedEnquiry && (
        <div
          className="enquiry-modal-backdrop"
          onClick={() => setSelectedEnquiry(null)}
          role="presentation"
        >
          <section
            className="enquiry-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="enquiry-details-heading"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="enquiry-modal-header">
              <h2 id="enquiry-details-heading">Enquiry Details</h2>

              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                aria-label="Close enquiry details"
              >
                ×
              </button>
            </div>

            <div className="enquiry-details">
              <p>
                <strong>Name:</strong> {selectedEnquiry.name || "—"}
              </p>
              <p>
                <strong>Phone:</strong> {selectedEnquiry.phone || "—"}
              </p>
              <p>
                <strong>Email:</strong> {selectedEnquiry.email || "Not provided"}
              </p>
              <p>
                <strong>Service:</strong> {selectedEnquiry.service || "—"}
              </p>
              <p>
                <strong>Status:</strong> {selectedEnquiry.status || "Pending"}
              </p>
              <p>
                <strong>Submitted:</strong> {formatDate(selectedEnquiry.createdAt)}
              </p>
              <div>
                <strong>Requirement / Message:</strong>
                <p className="enquiry-requirement">
                  {selectedEnquiry.requirement || "No additional message provided."}
                </p>
              </div>
            </div>

            <button
              className="inspection-btn"
              type="button"
              onClick={() => setSelectedEnquiry(null)}
            >
              Close
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

export default Enquiries;
