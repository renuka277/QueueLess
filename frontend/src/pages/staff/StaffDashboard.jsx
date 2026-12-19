
import { useEffect, useState } from "react";
import { useAuth } from "../../context/useAuth";
import api from "../../services/api";
import LogoutButton from "../../components/LogoutButton";
import {
  Clock,
  RefreshCw,
  Users,
  Building2,
  UserRound,
  Play,
  SkipForward,
  CheckCircle,
  PhoneCall,
  AlertCircle,
  ClipboardList,
} from "lucide-react";

function StaffDashboard() {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchDashboard() {
      try {
        const response = await api.get("/staff/dashboard");

        if (!cancelled) {
          setDashboard(response.data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load staff dashboard."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  async function refreshDashboard() {
    try {
      setRefreshing(true);
      setError("");
      setMessage("");

      const response = await api.get("/staff/dashboard");
      setDashboard(response.data);
      setMessage("Dashboard refreshed successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to refresh dashboard."
      );
    } finally {
      setRefreshing(false);
    }
  }

  async function performAction(url, method, successMessage) {
    try {
      setActionLoading(true);
      setError("");
      setMessage("");

      if (method === "POST") {
        await api.post(url);
      } else {
        await api.put(url);
      }

      const response = await api.get("/staff/dashboard");
      setDashboard(response.data);
      setMessage(successMessage);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Action failed. Please try again."
      );
    } finally {
      setActionLoading(false);
    }
  }

  const counters = dashboard?.counters || [];

  const totalWaiting = counters.reduce(
    (total, counter) =>
      total + (Number(counter.waitingCustomers) || 0),
    0
  );

  if (loading) {
    return (
      <div className="staff-state-page">
        <RefreshCw className="staff-spinner" size={32} />
        <p>Loading staff dashboard...</p>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="staff-state-page">
        <AlertCircle size={35} />
        <h3>Unable to load dashboard</h3>
        <p>{error}</p>
        <button
          className="staff-retry-button"
          onClick={refreshDashboard}
          disabled={refreshing}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="staff-dashboard">
      <header className="staff-header">
        <div className="staff-brand">
          <Clock size={27} />
          <span>QueueLess</span>
        </div>
        <LogoutButton />
      </header>

      <main className="staff-main">
        <section className="staff-welcome">
          <div className="staff-welcome-content">
            <p className="staff-label">STAFF PORTAL</p>
            <h1>Staff Dashboard</h1>
            <p>
              Welcome back,{" "}
              <strong>
                {dashboard?.staffName || user?.fullName || "Staff"}
              </strong>
            </p>
            <span className="staff-welcome-subtitle">
              Manage your counters and serve customers efficiently.
            </span>
          </div>

          <div className="staff-welcome-avatar">
            <UserRound size={54} />
          </div>
        </section>

        <section className="staff-summary">
          <div className="staff-summary-card">
            <div className="staff-summary-icon blue">
              <Building2 size={24} />
            </div>
            <div>
              <span>Assigned Counters</span>
              <h2>{counters.length}</h2>
            </div>
          </div>

          <div className="staff-summary-card">
            <div className="staff-summary-icon orange">
              <Users size={24} />
            </div>
            <div>
              <span>Total Waiting Customers</span>
              <h2>{totalWaiting}</h2>
            </div>
          </div>
        </section>

        <section className="staff-counter-section">
          <div className="staff-actions-header">
            <div>
              <p className="staff-section-label">QUEUE MANAGEMENT</p>
              <h2>My Assigned Counters</h2>
              <span>Monitor and manage your active queues.</span>
            </div>

            <button
              className="staff-refresh-button"
              onClick={refreshDashboard}
              disabled={refreshing || actionLoading}
            >
              <RefreshCw
                size={17}
                className={refreshing ? "staff-spinner" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh Queue"}
            </button>
          </div>

          {message && (
            <div className="staff-success">
              <CheckCircle size={19} />
              {message}
            </div>
          )}

          {error && (
            <div className="staff-error">
              <AlertCircle size={19} />
              {error}
            </div>
          )}

          {counters.length === 0 ? (
            <div className="staff-empty">
              <div className="staff-empty-icon">
                <ClipboardList size={35} />
              </div>
              <h3>No Counters Assigned</h3>
              <p>
                You don't have any counters assigned yet.
                Please contact your administrator.
              </p>
            </div>
          ) : (
            <div className="staff-counter-grid">
              {counters.map((counter) => {
                const current = counter.currentServingToken;
                const next = counter.nextWaitingToken;

                return (
                  <article
                    className="staff-counter-card"
                    key={counter.counterId}
                  >
                    <div className="counter-heading">
                      <div>
                        <p>COUNTER {counter.counterId}</p>
                        <h3>{counter.counterName}</h3>
                      </div>

                      <div className="counter-icon">
                        <Building2 size={24} />
                      </div>
                    </div>

                    <div className="counter-service">
                      <span>Banking Service</span>
                      <strong>{counter.serviceName}</strong>
                    </div>

                    <div className="counter-service">
                      <span>Branch Service ID</span>
                      <strong>{counter.branchServiceId}</strong>
                    </div>

                    <div className="waiting-box">
                      <div>
                        <Users size={20} />
                        <span>Waiting Customers</span>
                      </div>
                      <strong>{counter.waitingCustomers}</strong>
                    </div>

                    <div className="customer-queue-box">
                      <h4>
                        <UserRound size={17} />
                        Currently Serving
                      </h4>

                      {current ? (
                        <div className="queue-token-details">
                          <strong>{current.tokenNumber}</strong>
                          <span className="queue-status">
                            {current.status}
                          </span>
                        </div>
                      ) : (
                        <p>No customer currently serving</p>
                      )}
                    </div>

                    <div className="customer-queue-box next-customer">
                      <h4>
                        <Users size={17} />
                        Next Customer
                      </h4>

                      {next ? (
                        <div className="queue-token-details">
                          <strong>{next.tokenNumber}</strong>
                          <span>
                            Queue Position: {next.queuePosition}
                          </span>
                        </div>
                      ) : (
                        <p>No customers waiting</p>
                      )}
                    </div>

                    <div className="staff-queue-actions">
                      {!current && (
                        <button
                          className="queue-button call-button"
                          disabled={
                            actionLoading ||
                            Number(counter.waitingCustomers) === 0
                          }
                          onClick={() =>
                            performAction(
                              `/staff/queue/${counter.branchServiceId}/call-next`,
                              "POST",
                              "Next customer called successfully."
                            )
                          }
                        >
                          <PhoneCall size={17} />
                          Call Next Customer
                        </button>
                      )}

                      {current?.status === "CALLED" && (
                        <>
                          <button
                            className="queue-button start-button"
                            disabled={actionLoading}
                            onClick={() =>
                              performAction(
                                `/staff/queue/${current.tokenId}/start`,
                                "PUT",
                                "Service started successfully."
                              )
                            }
                          >
                            <Play size={17} />
                            Start Service
                          </button>

                          <button
                            className="queue-button skip-button"
                            disabled={actionLoading}
                            onClick={() =>
                              performAction(
                                `/staff/queue/${current.tokenId}/skip`,
                                "PUT",
                                "Customer skipped successfully."
                              )
                            }
                          >
                            <SkipForward size={17} />
                            Skip Customer
                          </button>
                        </>
                      )}

                      {current?.status === "SERVING" && (
                        <button
                          className="queue-button complete-button"
                          disabled={actionLoading}
                          onClick={() =>
                            performAction(
                              `/staff/queue/${current.tokenId}/complete`,
                              "PUT",
                              "Service completed successfully."
                            )
                          }
                        >
                          <CheckCircle size={17} />
                          Complete Service
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer className="staff-footer">
        © 2026 QueueLess. Smart Banking, Less Waiting.
      </footer>
    </div>
  );
}

export default StaffDashboard;
