
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import LogoutButton from "../../components/LogoutButton";
import {
  Clock,
  Ticket,
  ArrowLeft,
  History,
  CalendarDays,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";

const historyStatuses = ["COMPLETED", "CANCELLED", "SKIPPED"];

function TokenHistory() {
  const navigate = useNavigate();

  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadHistory = async () => {
      try {
        const response = await api.get("/tokens/my");

        const history = response.data
          .filter((token) =>
            historyStatuses.includes(
              String(token.status).toUpperCase()
            )
          )
          .sort(
            (a, b) =>
              new Date(b.generatedAt) - new Date(a.generatedAt)
          );

        if (!cancelled) {
          setTokens(history);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load token history."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadHistory();

    return () => {
      cancelled = true;
    };
  }, []);

  const refreshHistory = async () => {
    setRefreshing(true);
    setError("");

    try {
      const response = await api.get("/tokens/my");

      const history = response.data
        .filter((token) =>
          historyStatuses.includes(
            String(token.status).toUpperCase()
          )
        )
        .sort(
          (a, b) =>
            new Date(b.generatedAt) - new Date(a.generatedAt)
        );

      setTokens(history);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to refresh token history."
      );
    } finally {
      setRefreshing(false);
    }
  };

  const getStatusClass = (status) => {
    const value = String(status).toLowerCase();

    if (value === "completed") return "history-completed";
    if (value === "cancelled") return "history-cancelled";
    if (value === "skipped") return "history-skipped";

    return "";
  };

  const completedCount = tokens.filter(
    (token) => token.status?.toUpperCase() === "COMPLETED"
  ).length;

  const cancelledCount = tokens.filter(
    (token) => token.status?.toUpperCase() === "CANCELLED"
  ).length;

  const skippedCount = tokens.filter(
    (token) => token.status?.toUpperCase() === "SKIPPED"
  ).length;

  return (
    <div className="history-page">
      <header className="history-header">
        <div
          className="history-brand"
          onClick={() => navigate("/customer/dashboard")}
        >
          <Clock size={27} />
          <h2>QueueLess</h2>
        </div>

        <LogoutButton />
      </header>

      <main className="history-container">
        <button
          className="history-back"
          onClick={() => navigate("/customer/dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <section className="history-heading">
          <div className="history-heading-icon">
            <History size={30} />
          </div>

          <p>CUSTOMER PORTAL</p>
          <h1>Token History</h1>
          <span>
            View your previous banking visits and tokens.
          </span>
        </section>

        <div className="history-summary">
          <div className="history-summary-card">
            <div className="history-summary-icon blue">
              <History size={25} />
            </div>
            <div>
              <span>Total Previous Tokens</span>
              <h3>{tokens.length}</h3>
            </div>
          </div>

          <div className="history-summary-card">
            <div className="history-summary-icon green">
              <CheckCircle size={25} />
            </div>
            <div>
              <span>Completed</span>
              <h3>{completedCount}</h3>
            </div>
          </div>

          <div className="history-summary-card">
            <div className="history-summary-icon red">
              <XCircle size={25} />
            </div>
            <div>
              <span>Cancelled</span>
              <h3>{cancelledCount}</h3>
            </div>
          </div>

          <div className="history-summary-card">
            <div className="history-summary-icon orange">
              <AlertCircle size={25} />
            </div>
            <div>
              <span>Skipped</span>
              <h3>{skippedCount}</h3>
            </div>
          </div>
        </div>

        <div className="history-toolbar">
          <div>
            <h2>
              <History size={22} />
              Previous Tokens
            </h2>
            <p>Review your completed and cancelled queue visits.</p>
          </div>

          <button
            className="history-refresh"
            onClick={refreshHistory}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "history-spinning" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {loading && (
          <div className="history-message">
            <div className="history-loader"></div>
            <p>Loading token history...</p>
          </div>
        )}

        {!loading && error && (
          <div className="history-error">
            <AlertCircle size={25} />
            <p>{error}</p>
            <button onClick={refreshHistory}>Try Again</button>
          </div>
        )}

        {!loading && !error && tokens.length === 0 && (
          <div className="history-empty">
            <div className="history-empty-icon">
              <History size={42} />
            </div>

            <h3>No Previous Tokens</h3>

            <p>
              Your completed, cancelled, and skipped tokens will
              appear here.
            </p>

            <button
              onClick={() => navigate("/customer/select-bank")}
            >
              Generate Token
            </button>
          </div>
        )}

        {!loading && !error && tokens.length > 0 && (
          <div className="history-list">
            {tokens.map((token) => (
              <div className="history-card" key={token.tokenId}>
                <div className="history-card-top">
                  <div>
                    <span className="history-label">
                      TOKEN NUMBER
                    </span>
                    <h2>{token.tokenNumber}</h2>
                  </div>

                  <span
                    className={`history-status ${getStatusClass(
                      token.status
                    )}`}
                  >
                    {token.status}
                  </span>
                </div>

                <div className="history-details">
                  <div>
                    <Ticket size={18} />
                    <span>Token ID: {token.tokenId}</span>
                  </div>

                  <div>
                    <Ticket size={18} />
                    <span>
                      Branch Service ID: {token.branchServiceId}
                    </span>
                  </div>

                  <div>
                    <CalendarDays size={18} />
                    <span>
                      Generated:{" "}
                      {token.generatedAt
                        ? new Date(
                            token.generatedAt
                          ).toLocaleString()
                        : "Not available"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="history-footer">
        © 2026 QueueLess. Smart Banking Queue Management.
      </footer>
    </div>
  );
}

export default TokenHistory;
