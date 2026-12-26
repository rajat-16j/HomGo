
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CustomerNotifications.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const FILTERS = [
  "All",
  "Unread",
  "Bookings",
  "Inspections",
  "Painters",
  "Support",
  "Account",
  "System",
];

const CATEGORY_ICONS = {
  Bookings: "▣",
  Inspections: "◷",
  Painters: "✦",
  Support: "?",
  Account: "♙",
  System: "⚙",
};

const CATEGORY_COLORS = {
  Bookings: "blue",
  Inspections: "purple",
  Painters: "orange",
  Support: "green",
  Account: "gray",
  System: "gray",
};

function getStoredCustomerToken() {
  return (
    localStorage.getItem("customerToken") ||
    sessionStorage.getItem("customerToken") ||
    ""
  );
}

function formatDate(dateString) {
  if (!dateString) return "";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const diff = now.getTime() - date.getTime();

  if (diff >= 0 && diff < 60_000) return "Just now";
  if (diff >= 0 && diff < 3_600_000) {
    const minutes = Math.floor(diff / 60_000);
    return `${minutes}m ago`;
  }
  if (diff >= 0 && diff < 86_400_000) {
    const hours = Math.floor(diff / 3_600_000);
    return `${hours}h ago`;
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year:
      date.getFullYear() !== now.getFullYear()
        ? "numeric"
        : undefined,
  });
}

async function apiRequest(path, options = {}) {
  const token = getStoredCustomerToken();

  if (!token) {
    throw new Error("Please log in to view your notifications.");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || `Request failed (${response.status})`
    );
  }

  return data;
}

export default function CustomerNotifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 20,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadNotifications = useCallback(
    async ({ showLoading = true } = {}) => {
      if (showLoading) setLoading(true);

      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "20",
        });

        if (activeFilter === "Unread") {
          params.set("unreadOnly", "true");
        } else if (activeFilter !== "All") {
          params.set("category", activeFilter);
        }

        const [listResult, countResult] = await Promise.all([
          apiRequest(`/notifications?${params.toString()}`),
          apiRequest("/notifications/unread-count"),
        ]);

        setNotifications(listResult.notifications || []);
        setPagination(
          listResult.pagination || {
            total: (listResult.notifications || []).length,
            totalPages: 1,
            limit: 20,
          }
        );
        setUnreadCount(countResult.unreadCount || 0);
      } catch (err) {
        setError(err.message || "Unable to load notifications.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, activeFilter]
  );

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const filteredNotifications = notifications.filter((item) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    return [
      item.title,
      item.message,
      item.category,
      item.type,
      item.metadata?.bookingReference,
      item.metadata?.service,
      item.metadata?.painterName,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
  });

  const performAction = async (id, action, successMessage) => {
    setActionId(id || "all");
    setError("");
    setNotice("");

    try {
      await action();
      setNotice(successMessage);
      await loadNotifications({ showLoading: false });
    } catch (err) {
      setError(err.message || "The action could not be completed.");
    } finally {
      setActionId(null);
    }
  };

  const markAsRead = (item) =>
    performAction(
      item._id,
      () => apiRequest(`/notifications/${item._id}/read`, {
        method: "PATCH",
      }),
      "Notification marked as read."
    );

  const markAsUnread = (item) =>
    performAction(
      item._id,
      () => apiRequest(`/notifications/${item._id}/unread`, {
        method: "PATCH",
      }),
      "Notification marked as unread."
    );

  const deleteNotification = (item) => {
    if (!window.confirm("Delete this notification?")) return;

    return performAction(
      item._id,
      () => apiRequest(`/notifications/${item._id}`, {
        method: "DELETE",
      }),
      "Notification deleted."
    );
  };

  const markAllAsRead = () =>
    performAction(
      null,
      () => apiRequest("/notifications/read-all", {
        method: "PATCH",
      }),
      "All notifications marked as read."
    );

  const clearReadNotifications = () => {
    if (
      !window.confirm(
        "Delete all read notifications? This cannot be undone."
      )
    ) {
      return;
    }

    performAction(
      null,
      () => apiRequest("/notifications/read", {
        method: "DELETE",
      }),
      "Read notifications cleared."
    );
  };

  const openNotification = async (item) => {
    if (!item.isRead) {
      try {
        await apiRequest(`/notifications/${item._id}/read`, {
          method: "PATCH",
        });
      } catch {
        // Still allow the customer to open the notification destination.
      }
    }

    if (item.link && item.link.startsWith("/")) {
      navigate(item.link);
    } else {
      navigate("/customer/bookings");
    }

    loadNotifications({ showLoading: false });
  };

  const changeFilter = (filter) => {
    setActiveFilter(filter);
    setPage(1);
    setSearch("");
  };

  const refresh = () => {
    setRefreshing(true);
    loadNotifications({ showLoading: false });
  };

  return (
    <main className="customer-notifications">
      <header className="notifications-header">
        <div>
          <div className="notifications-eyebrow">
            CUSTOMER CENTER
          </div>
          <h1>Notifications</h1>
          <p>
            Stay up to date with your bookings, inspections and
            service activity.
          </p>
        </div>

        <button
          type="button"
          className="notifications-refresh"
          onClick={refresh}
          disabled={loading || refreshing}
        >
          <span className={refreshing ? "refresh-spinning" : ""}>
            ↻
          </span>
          Refresh
        </button>
      </header>

      <section className="notifications-summary">
        <div className="notifications-summary-icon">♧</div>
        <div className="notifications-summary-copy">
          <span>Unread notifications</span>
          <strong>{unreadCount}</strong>
          <small>
            {unreadCount === 0
              ? "You're all caught up."
              : "Updates waiting for your attention."}
          </small>
        </div>
        <div className="notifications-summary-actions">
          <button
            type="button"
            className="notifications-button notifications-button-light"
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || actionId !== null}
          >
            Mark all as read
          </button>
        </div>
      </section>

      <section className="notifications-workspace">
        <div className="notifications-toolbar">
          <div className="notifications-filter-list">
            {FILTERS.map((filter) => (
              <button
                type="button"
                key={filter}
                className={`notifications-filter ${
                  activeFilter === filter ? "active" : ""
                }`}
                onClick={() => changeFilter(filter)}
              >
                {filter}
                {filter === "Unread" && unreadCount > 0 && (
                  <span className="notifications-filter-count">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          <label className="notifications-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search notifications..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search notifications"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch("")}
              >
                ×
              </button>
            )}
          </label>
        </div>

        <div className="notifications-list-header">
          <div>
            <h2>
              {activeFilter === "All"
                ? "Recent activity"
                : activeFilter === "Unread"
                ? "Unread notifications"
                : `${activeFilter} notifications`}
            </h2>
            <p>
              {pagination.total} notification
              {pagination.total === 1 ? "" : "s"}
            </p>
          </div>

          <button
            type="button"
            className="notifications-clear-button"
            onClick={clearReadNotifications}
            disabled={actionId !== null}
          >
            Clear read
          </button>
        </div>

        {error && (
          <div className="notifications-alert notifications-alert-error">
            <span>!</span>
            <div>
              <strong>Something went wrong</strong>
              <p>{error}</p>
              <button type="button" onClick={refresh}>
                Try again
              </button>
            </div>
          </div>
        )}

        {notice && !error && (
          <div className="notifications-alert notifications-alert-success">
            {notice}
            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setNotice("")}
            >
              ×
            </button>
          </div>
        )}

        {loading ? (
          <div className="notifications-loading">
            <div className="notifications-spinner" />
            <p>Loading your notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="notifications-empty">
            <div className="notifications-empty-icon">♧</div>
            <h3>
              {search
                ? "No matching notifications"
                : activeFilter === "Unread"
                ? "You're all caught up"
                : "No notifications yet"}
            </h3>
            <p>
              {search
                ? "Try a different search term."
                : "Important booking and service updates will appear here."}
            </p>
            {search && (
              <button
                type="button"
                className="notifications-button notifications-button-primary"
                onClick={() => setSearch("")}
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="notifications-list">
            {filteredNotifications.map((item) => {
              const category = item.category || "System";
              const color = CATEGORY_COLORS[category] || "gray";
              const busy = actionId === item._id || actionId === "all";

              return (
                <article
                  className={`notification-card ${
                    item.isRead ? "is-read" : "is-unread"
                  }`}
                  key={item._id}
                >
                  <button
                    type="button"
                    className={`notification-category-icon icon-${color}`}
                    aria-label={`${category} notification`}
                    onClick={() => openNotification(item)}
                  >
                    {CATEGORY_ICONS[category] || "•"}
                  </button>

                  <button
                    type="button"
                    className="notification-content"
                    onClick={() => openNotification(item)}
                  >
                    <div className="notification-title-row">
                      <h3>{item.title}</h3>
                      {!item.isRead && (
                        <span
                          className="notification-unread-dot"
                          aria-label="Unread"
                        />
                      )}
                    </div>

                    <p>{item.message}</p>

                    <div className="notification-meta">
                      <span className={`notification-category-tag tag-${color}`}>
                        {category}
                      </span>
                      {item.metadata?.bookingReference && (
                        <span>
                          Booking {item.metadata.bookingReference}
                        </span>
                      )}
                      <time dateTime={item.createdAt}>
                        {formatDate(item.createdAt)}
                      </time>
                    </div>
                  </button>

                  <div className="notification-actions">
                    <button
                      type="button"
                      title={item.isRead ? "Mark as unread" : "Mark as read"}
                      aria-label={
                        item.isRead ? "Mark as unread" : "Mark as read"
                      }
                      disabled={busy}
                      onClick={() =>
                        item.isRead
                          ? markAsUnread(item)
                          : markAsRead(item)
                      }
                    >
                      {item.isRead ? "○" : "✓"}
                    </button>

                    <button
                      type="button"
                      title="Delete notification"
                      aria-label="Delete notification"
                      disabled={busy}
                      onClick={() => deleteNotification(item)}
                    >
                      ×
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!loading && pagination.totalPages > 1 && (
          <nav
            className="notifications-pagination"
            aria-label="Notifications pages"
          >
            <span>
              Page {page} of {pagination.totalPages}
            </span>
            <div>
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => current - 1)}
              >
                ← Previous
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
              >
                Next →
              </button>
            </div>
          </nav>
        )}
      </section>
    </main>
  );
}
