
import "./Customers.css";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  FaUsers,
  FaUserCheck,
  FaUserTimes,
  FaUserPlus,
  FaDownload,
  FaSearch,
  FaEye,
  FaPhoneAlt,
} from "react-icons/fa";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function getAdminToken() {
  return (
    localStorage.getItem("adminToken") ||
    sessionStorage.getItem("adminToken") ||
    ""
  );
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getCity(user) {
  const addresses = user.addresses || [];
  const defaultAddress = addresses.find(
    (address) => address.isDefault
  );
  const address = defaultAddress || addresses[0];

  return address?.city || "—";
}

function Users() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    newThisMonth: 0,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = getAdminToken();

      if (!token) {
        throw new Error(
          "Admin session not found. Please log in again."
        );
      }

      const params = new URLSearchParams({
        search,
        status: statusFilter,
        sort,
      });

      const response = await fetch(
        `${API_URL}/users/admin/all?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Could not load registered users."
        );
      }

      setUsers(Array.isArray(data.users) ? data.users : []);
      setStats(
        data.stats || {
          total: 0,
          active: 0,
          inactive: 0,
          newThisMonth: 0,
        }
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sort]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const exportCSV = () => {
    if (!users.length) {
      window.alert("There are no users to export.");
      return;
    }

    const columns = [
      ["ID", (user) => user._id],
      ["Full Name", (user) => user.fullName],
      ["Email", (user) => user.email],
      ["Phone", (user) => user.phone],
      ["Alternate Phone", (user) => user.alternatePhone],
      ["City", (user) => getCity(user)],
      ["Role", (user) => user.role],
      ["Status", (user) => user.status],
      ["Date of Birth", (user) => formatDate(user.dateOfBirth)],
      ["Registered On", (user) => formatDate(user.createdAt)],
      ["Last Updated", (user) => formatDate(user.updatedAt)],
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [
      columns.map(([heading]) => escapeCSV(heading)).join(","),
      ...users.map((user) =>
        columns
          .map(([, getValue]) => escapeCSV(getValue(user)))
          .join(",")
      ),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "homgo-users.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const visibleUsers = useMemo(() => users, [users]);

  return (
    <div className="customers-page">
      <div className="customers-container">
        <div className="customers-header">
          <div>
            <h1>Users</h1>
            <p>
              Manage registered accounts and view their profile
              information.
            </p>
          </div>

          <button className="export-btn" onClick={exportCSV}>
            <FaDownload />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="customer-stats">
          <div className="stat-card">
            <div className="stat-icon blue">
              <FaUsers />
            </div>
            <div>
              <h2>{stats.total}</h2>
              <p>Total Users</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <FaUserCheck />
            </div>
            <div>
              <h2>{stats.active}</h2>
              <p>Active Users</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <FaUserTimes />
            </div>
            <div>
              <h2>{stats.inactive}</h2>
              <p>Inactive Users</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">
              <FaUserPlus />
            </div>
            <div>
              <h2>{stats.newThisMonth}</h2>
              <p>New This Month</p>
            </div>
          </div>
        </div>

        <div className="customers-toolbar">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by name, phone, email or city..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="toolbar-filters">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option>All Status</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="users-error" role="alert">
            <p>{error}</p>
            <button onClick={fetchUsers}>Retry</button>
          </div>
        )}

        <div className="table-card">
          <table className="customer-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>User</th>
                <th>Phone</th>
                <th>City</th>
                <th>Role</th>
                <th>Registered On</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8">Loading registered users...</td>
                </tr>
              ) : visibleUsers.length === 0 ? (
                <tr>
                  <td colSpan="8">
                    {error
                      ? "Users could not be loaded."
                      : "No registered users found."}
                  </td>
                </tr>
              ) : (
                visibleUsers.map((user) => (
                  <tr key={user._id}>
                    <td>
                      {user._id
                        ? `USR${user._id.slice(-6).toUpperCase()}`
                        : "—"}
                    </td>

                    <td>
                      <div className="customer-info">
                        <h4>{user.fullName || "Unnamed User"}</h4>
                        <span>{user.email || "—"}</span>
                      </div>
                    </td>

                    <td>{user.phone || "—"}</td>
                    <td>{getCity(user)}</td>
                    <td>{user.role || "customer"}</td>

                    <td>{formatDate(user.createdAt)}</td>

                    <td>
                      <span
                        className={`status ${
                          user.status?.toLowerCase() || "inactive"
                        }`}
                      >
                        {user.status || "Unknown"}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="view-btn"
                          title="View User"
                          onClick={() => setSelectedUser(user)}
                        >
                          <FaEye />
                        </button>

                        {user.phone && (
                          <a
                            href={`tel:${user.phone}`}
                            className="call-btn"
                            title="Call User"
                          >
                            <FaPhoneAlt />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="users-result-count">
          Showing {visibleUsers.length} user
          {visibleUsers.length === 1 ? "" : "s"}
        </div>
      </div>

      {selectedUser && (
        <div
          className="user-modal-backdrop"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="user-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="user-modal-header">
              <h2 id="user-modal-title">User Details</h2>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close user details"
              >
                ×
              </button>
            </div>

            {selectedUser.profilePhoto && (
              <img
                className="user-profile-photo"
                src={selectedUser.profilePhoto}
                alt={selectedUser.fullName || "User profile"}
              />
            )}

            <div className="user-detail-list">
              <p><strong>Full Name:</strong> {selectedUser.fullName || "—"}</p>
              <p><strong>Email:</strong> {selectedUser.email || "—"}</p>
              <p><strong>Phone:</strong> {selectedUser.phone || "—"}</p>
              <p><strong>Alternate Phone:</strong> {selectedUser.alternatePhone || "—"}</p>
              <p><strong>Date of Birth:</strong> {formatDate(selectedUser.dateOfBirth)}</p>
              <p><strong>Role:</strong> {selectedUser.role || "—"}</p>
              <p><strong>Status:</strong> {selectedUser.status || "—"}</p>
              <p><strong>Registered:</strong> {formatDate(selectedUser.createdAt)}</p>
              <p><strong>Last Updated:</strong> {formatDate(selectedUser.updatedAt)}</p>

              <h3>Saved Addresses</h3>

              {!selectedUser.addresses?.length ? (
                <p>No saved addresses.</p>
              ) : (
                selectedUser.addresses.map((address, index) => (
                  <div
                    className="user-address"
                    key={address._id || index}
                  >
                    <strong>
                      {address.label || "Address"}
                      {address.isDefault ? " (Default)" : ""}
                    </strong>
                    <p>{address.recipientName || "—"}</p>
                    <p>{address.phone || "—"}</p>
                    <p>
                      {[
                        address.houseNumber,
                        address.street,
                        address.landmark,
                        address.city,
                        address.state,
                        address.pinCode,
                      ]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </p>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              className="export-btn"
              onClick={() => setSelectedUser(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
