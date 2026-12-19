
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [search, setSearch] = useState("");
  const [readFilter, setReadFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  async function loadNotifications(isRefresh = false) {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await api.get("/notifications/admin/all");
      setNotifications(response.data || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load notifications."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchNotifications() {
      try {
        const response = await api.get("/notifications/admin/all");

        if (!cancelled) {
          setNotifications(response.data || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load notifications."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchNotifications();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredNotifications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return notifications.filter((notification) => {
      const matchesSearch =
        notification.message?.toLowerCase().includes(query) ||
        String(notification.userId).includes(query) ||
        String(notification.tokenId).includes(query) ||
        String(notification.notificationId).includes(query);

      const matchesReadStatus =
        readFilter === "ALL" ||
        (readFilter === "READ" && notification.isRead) ||
        (readFilter === "UNREAD" && !notification.isRead);

      return matchesSearch && matchesReadStatus;
    });
  }, [notifications, search, readFilter]);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const readCount = notifications.filter(
    (notification) => notification.isRead
  ).length;

  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <div className="admin-notifications-page">
      <header>
        <Link to="/admin/dashboard" className="admin-back-link">
          ← Back to Dashboard
        </Link>

        <p className="admin-page-label">ADMINISTRATION</p>
        <h1>Notifications</h1>
        <p>Monitor notifications generated across QueueLess.</p>
      </header>

      <section className="admin-notification-summary">
        <div>
          <h3>{notifications.length}</h3>
          <p>Total Notifications</p>
        </div>

        <div>
          <h3>{unreadCount}</h3>
          <p>Unread Notifications</p>
        </div>

        <div>
          <h3>{readCount}</h3>
          <p>Read Notifications</p>
        </div>
      </section>

      <section className="admin-notification-list">
        <div className="admin-notification-heading">
          <h2>All Notifications</h2>

          <button
            onClick={() => loadNotifications(true)}
            disabled={refreshing || loading}
          >
            {refreshing ? "Refreshing..." : "↻ Refresh"}
          </button>
        </div>

        <div className="admin-notification-filters">
          <input
            type="text"
            placeholder="Search message, user ID, token ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={readFilter}
            onChange={(e) => setReadFilter(e.target.value)}
          >
            <option value="ALL">All Notifications</option>
            <option value="UNREAD">Unread</option>
            <option value="READ">Read</option>
          </select>
        </div>

        {error && (
          <div className="admin-notification-error">
            {error}
            <button onClick={() => loadNotifications()}>Retry</button>
          </div>
        )}

        {loading ? (
          <p>Loading notifications...</p>
        ) : (
          <>
            <p className="admin-notification-count">
              {filteredNotifications.length} notifications found
            </p>

            <div className="admin-notification-table-wrapper">
              <table className="admin-notification-table">
                <thead>
                  <tr>
                    <th>Notification ID</th>
                    <th>User ID</th>
                    <th>Token ID</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Created At</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredNotifications.map((notification) => (
                    <tr key={notification.notificationId}>
                      <td>#{notification.notificationId}</td>
                      <td>{notification.userId}</td>
                      <td>#{notification.tokenId}</td>
                      <td>{notification.message}</td>
                      <td>
                        <span
                          className={
                            notification.isRead
                              ? "admin-notification-status read"
                              : "admin-notification-status unread"
                          }
                        >
                          {notification.isRead ? "Read" : "Unread"}
                        </span>
                      </td>
                      <td>{formatDate(notification.createdAt)}</td>
                    </tr>
                  ))}

                  {filteredNotifications.length === 0 && (
                    <tr>
                      <td colSpan="6">
                        No matching notifications found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default AdminNotifications;
