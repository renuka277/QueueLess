
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import LogoutButton from "../../components/LogoutButton";
import {
  Clock,
  Bell,
  ArrowLeft,
  Check,
  CheckCheck,
  RefreshCw,
  Ticket,
  AlertCircle,
  CheckCircle,
  Inbox,
} from "lucide-react";

function Notifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [markingId, setMarkingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [message, setMessage] = useState(null);

  const loadNotificationData = async () => {
    const [notificationResponse, countResponse] =
      await Promise.all([
        api.get("/notifications/my"),
        api.get("/notifications/unread-count"),
      ]);

    return {
      notifications: notificationResponse.data,
      unreadCount:
        typeof countResponse.data === "number"
          ? countResponse.data
          : countResponse.data.unreadCount ?? 0,
    };
  };

  useEffect(() => {
    let cancelled = false;

    loadNotificationData()
      .then((data) => {
        if (!cancelled) {
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load notifications. Please try again."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const refreshNotifications = async () => {
    setRefreshing(true);
    setError("");

    try {
      const data = await loadNotificationData();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to refresh notifications."
      );
    } finally {
      setRefreshing(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      setMarkingId(notificationId);
      setMessage(null);

      await api.put(`/notifications/${notificationId}/read`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.notificationId === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));

      setMessage({
        type: "success",
        text: "Notification marked as read.",
      });
    } catch (err) {
      setMessage({
        type: "error",
        text:
          err.response?.data?.message ||
          "Unable to mark notification as read.",
      });
    } finally {
      setMarkingId(null);
    }
  };

  const markAllAsRead = async () => {
    const unreadNotifications = notifications.filter(
      (notification) => !notification.isRead
    );

    if (unreadNotifications.length === 0) return;

    setMarkingAll(true);
    setMessage(null);

    try {
      const results = await Promise.allSettled(
        unreadNotifications.map((notification) =>
          api.put(
            `/notifications/${notification.notificationId}/read`
          )
        )
      );

      const successfulIds = unreadNotifications
        .filter((notification, index) =>
          results[index].status === "fulfilled"
        )
        .map((notification) => notification.notificationId);

      setNotifications((previous) =>
        previous.map((notification) =>
          successfulIds.includes(notification.notificationId)
            ? { ...notification, isRead: true }
            : notification
        )
      );

      const remainingUnread =
        unreadNotifications.length - successfulIds.length;

      setUnreadCount((previous) =>
        Math.max(0, previous - successfulIds.length)
      );

      setMessage(
        remainingUnread === 0
          ? {
              type: "success",
              text: "All notifications marked as read.",
            }
          : {
              type: "error",
              text: `${successfulIds.length} notification(s) marked as read. ${remainingUnread} could not be updated.`,
            }
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const readCount = notifications.length - unreadCount;

  return (
    <div className="notifications-page">
      <header className="notifications-header">
        <div
          className="notifications-brand"
          onClick={() => navigate("/customer/dashboard")}
        >
          <Clock size={27} />
          <h2>QueueLess</h2>
        </div>

        <LogoutButton />
      </header>

      <main className="notifications-container">
        <button
          className="notifications-back"
          onClick={() => navigate("/customer/dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <section className="notifications-heading">
          <div className="notifications-heading-icon">
            <Bell size={30} />
          </div>

          <p>CUSTOMER PORTAL</p>
          <h1>Notifications</h1>
          <span>
            Stay updated about your banking queue.
          </span>
        </section>

        <div className="notifications-summary-grid">
          <div className="notifications-summary-card">
            <div className="notifications-summary-icon blue">
              <Bell size={25} />
            </div>
            <div>
              <span>Unread Notifications</span>
              <h2>{unreadCount}</h2>
            </div>
          </div>

          <div className="notifications-summary-card">
            <div className="notifications-summary-icon green">
              <CheckCircle size={25} />
            </div>
            <div>
              <span>Read Notifications</span>
              <h2>{readCount}</h2>
            </div>
          </div>

          <div className="notifications-summary-card">
            <div className="notifications-summary-icon purple">
              <Inbox size={25} />
            </div>
            <div>
              <span>Total Notifications</span>
              <h2>{notifications.length}</h2>
            </div>
          </div>
        </div>

        <div className="notifications-toolbar">
          <div>
            <h2>Your Notifications</h2>
            <p>Updates and messages about your queue tokens.</p>
          </div>

          <button
            className="notifications-refresh"
            onClick={refreshNotifications}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "notifications-spinning" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {message && (
          <div className={`notifications-alert ${message.type}`}>
            {message.type === "success" ? (
              <CheckCircle size={19} />
            ) : (
              <AlertCircle size={19} />
            )}

            <span>{message.text}</span>
          </div>
        )}

        {!loading && !error && unreadCount > 0 && (
          <div className="notifications-mark-all">
            <span>
              You have {unreadCount} unread notification(s).
            </span>

            <button
              className="mark-all-button"
              onClick={markAllAsRead}
              disabled={markingAll}
            >
              <CheckCheck size={17} />
              {markingAll ? "Updating..." : "Mark All as Read"}
            </button>
          </div>
        )}

        {loading && (
          <div className="notifications-message">
            <div className="notifications-loader"></div>
            <p>Loading notifications...</p>
          </div>
        )}

        {!loading && error && (
          <div className="notifications-error">
            <AlertCircle size={25} />
            <p>{error}</p>
            <button onClick={refreshNotifications}>Try Again</button>
          </div>
        )}

        {!loading && !error && notifications.length === 0 && (
          <div className="notifications-empty">
            <div className="notifications-empty-icon">
              <Bell size={42} />
            </div>

            <h3>No Notifications</h3>
            <p>You don't have any notifications yet.</p>
          </div>
        )}

        {!loading && !error && notifications.length > 0 && (
          <div className="notifications-list">
            {notifications.map((notification) => (
              <div
                className={`notification-card ${
                  !notification.isRead
                    ? "notification-unread"
                    : ""
                }`}
                key={notification.notificationId}
              >
                <div className="notification-icon">
                  <Bell size={22} />
                </div>

                <div className="notification-content">
                  <div className="notification-top">
                    <span
                      className={
                        notification.isRead
                          ? "notification-read-label"
                          : "notification-unread-label"
                      }
                    >
                      {notification.isRead ? "READ" : "UNREAD"}
                    </span>

                    {!notification.isRead && (
                      <span className="notification-dot" />
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <div className="notification-meta">
                    <span>
                      <Ticket size={15} />
                      Token ID: {notification.tokenId ?? "N/A"}
                    </span>

                    <span>
                      <Clock size={15} />
                      {notification.createdAt
                        ? new Date(
                            notification.createdAt
                          ).toLocaleString()
                        : "Date unavailable"}
                    </span>
                  </div>

                  {!notification.isRead && (
                    <button
                      className="notification-read-button"
                      onClick={() =>
                        markAsRead(notification.notificationId)
                      }
                      disabled={
                        markingId === notification.notificationId ||
                        markingAll
                      }
                    >
                      <Check size={16} />
                      {markingId === notification.notificationId
                        ? "Updating..."
                        : "Mark as Read"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="notifications-footer">
        © 2026 QueueLess. Smart Banking Queue Management.
      </footer>
    </div>
  );
}

export default Notifications;
