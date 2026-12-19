
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import LogoutButton from "../../components/LogoutButton";
import {
  Clock,
  Ticket,
  RefreshCw,
  XCircle,
  ArrowLeft,
  Timer,
  MapPin,
  CheckCircle,
  AlertCircle,
  X,
  Activity,
  Loader2,
} from "lucide-react";

// Fetch tokens and their detailed queue status
const loadTokenData = async () => {
  const response = await api.get("/tokens/my");
  const tokenList = response.data;

  const detailedTokens = await Promise.all(
    tokenList.map(async (token) => {
      try {
        const statusResponse = await api.get(
          `/tokens/${token.tokenId}/detailed-status`
        );

        return {
          ...token,
          ...statusResponse.data,
        };
      } catch {
        return token;
      }
    })
  );

  return detailedTokens;
};

function MyTokens() {
  const navigate = useNavigate();

  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [selectedToken, setSelectedToken] = useState(null);
  const [message, setMessage] = useState(null);

  // Load tokens when the page opens
  useEffect(() => {
    let cancelled = false;

    loadTokenData()
      .then((detailedTokens) => {
        if (!cancelled) {
          setTokens(detailedTokens);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load your tokens. Please try again."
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

  // Refresh tokens
  const refreshTokens = async () => {
    setRefreshing(true);
    setError("");

    try {
      const detailedTokens = await loadTokenData();
      setTokens(detailedTokens);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your tokens. Please try again."
      );
    } finally {
      setRefreshing(false);
    }
  };

  // Cancel selected token
  const cancelToken = async () => {
    if (!selectedToken) return;

    const tokenId = selectedToken.tokenId;

    try {
      setCancellingId(tokenId);
      setMessage(null);

      await api.put(`/tokens/${tokenId}/cancel`);

      setSelectedToken(null);

      setMessage({
        type: "success",
        text: "Token cancelled successfully.",
      });

      const detailedTokens = await loadTokenData();
      setTokens(detailedTokens);
    } catch (err) {
      setMessage({
        type: "error",
        text:
          err.response?.data?.message ||
          "Unable to cancel token. Please try again.",
      });
    } finally {
      setCancellingId(null);
    }
  };

  const isActive = (status) =>
    ["WAITING", "CALLED", "SERVING"].includes(
      String(status).toUpperCase()
    );

  const getStatusClass = (status) => {
    const value = String(status).toLowerCase();

    if (value === "waiting") return "status-waiting";
    if (value === "called") return "status-called";
    if (value === "serving") return "status-serving";
    if (value === "completed") return "status-completed";
    if (value === "cancelled") return "status-cancelled";
    if (value === "skipped") return "status-skipped";

    return "";
  };

  const activeTokens = tokens.filter((token) =>
    isActive(token.status)
  );

  return (
    <div className="mytokens-page">
      <header className="mytokens-header">
        <div
          className="mytokens-brand"
          onClick={() => navigate("/customer/dashboard")}
        >
          <Clock size={28} />
          <h2>QueueLess</h2>
        </div>

        <LogoutButton />
      </header>

      <main className="mytokens-container">
        <button
          type="button"
          className="mytokens-back"
          onClick={() => navigate("/customer/dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <section className="mytokens-heading">
          <div className="mytokens-heading-icon">
            <Ticket size={30} />
          </div>

          <p>CUSTOMER PORTAL</p>
          <h1>My Active Tokens</h1>
          <span>
            Monitor your banking queue and track your service status.
          </span>
        </section>

        <div className="mytokens-summary">
          <div className="mytokens-summary-card">
            <Ticket size={25} />
            <div>
              <span>Total Tokens</span>
              <h3>{tokens.length}</h3>
            </div>
          </div>

          <div className="mytokens-summary-card">
            <Activity size={25} />
            <div>
              <span>Active Tokens</span>
              <h3>{activeTokens.length}</h3>
            </div>
          </div>
        </div>

        <div className="mytokens-toolbar">
          <div>
            <h2>
              <Ticket size={22} />
              Your Tokens
            </h2>
            <p>View your current and previous queue tokens.</p>
          </div>

          <button
            type="button"
            className="mytokens-refresh"
            onClick={refreshTokens}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "mytokens-spinning" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {message && (
          <div className={`mytokens-alert ${message.type}`}>
            {message.type === "success" ? (
              <CheckCircle size={19} />
            ) : (
              <AlertCircle size={19} />
            )}

            <span>{message.text}</span>

            <button
              type="button"
              onClick={() => setMessage(null)}
              aria-label="Dismiss message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {loading && (
          <div className="mytokens-message">
            <div className="mytokens-loader"></div>
            <p>Loading your tokens...</p>
          </div>
        )}

        {!loading && error && (
          <div className="mytokens-error">
            <AlertCircle size={25} />
            <p>{error}</p>
            <button type="button" onClick={refreshTokens}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && tokens.length === 0 && (
          <div className="mytokens-empty">
            <div className="mytokens-empty-icon">
              <Ticket size={42} />
            </div>

            <h3>No Tokens Found</h3>

            <p>
              You haven't generated any queue tokens yet.
              Start by selecting a bank and banking service.
            </p>

            <button
              type="button"
              onClick={() => navigate("/customer/select-bank")}
            >
              Generate Your First Token
            </button>
          </div>
        )}

        {!loading && !error && tokens.length > 0 && (
          <div className="mytokens-list">
            {tokens.map((token) => (
              <div className="mytoken-card" key={token.tokenId}>
                <div className="mytoken-top">
                  <div>
                    <span className="mytoken-label">
                      TOKEN NUMBER
                    </span>
                    <h2>{token.tokenNumber}</h2>
                  </div>

                  <span
                    className={`mytoken-status ${getStatusClass(
                      token.status
                    )}`}
                  >
                    {token.status}
                  </span>
                </div>

                <div className="mytoken-info">
                  <div>
                    <Ticket size={18} />
                    <span>Token ID: {token.tokenId}</span>
                  </div>

                  <div>
                    <MapPin size={18} />
                    <span>
                      Branch Service ID: {token.branchServiceId}
                    </span>
                  </div>

                  <div>
                    <Clock size={18} />
                    <span>
                      Generated:{" "}
                      {token.generatedAt
                        ? new Date(token.generatedAt).toLocaleString()
                        : "Not available"}
                    </span>
                  </div>

                  <div>
                    <Ticket size={18} />
                    <span>
                      Queue Position:{" "}
                      {token.queuePosition ?? "Not available"}
                    </span>
                  </div>

                  <div>
                    <Timer size={18} />
                    <span>
                      Estimated Wait:{" "}
                      {token.estimatedWaitMinutes != null
                        ? `${token.estimatedWaitMinutes} minutes`
                        : "Not available"}
                    </span>
                  </div>

                  {token.estimatedServiceTime && (
                    <div>
                      <Clock size={18} />
                      <span>
                        Estimated Service Time:{" "}
                        {new Date(
                          token.estimatedServiceTime
                        ).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                {isActive(token.status) && (
                  <button
                    type="button"
                    className="mytoken-cancel"
                    onClick={() => {
                      setSelectedToken(token);
                    }}
                    disabled={cancellingId === token.tokenId}
                  >
                    <XCircle size={17} />
                    Cancel Token
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="mytokens-footer">
        © 2026 QueueLess. Smart Banking Queue Management.
      </footer>

      {/* Cancel Token Confirmation Modal */}
      {selectedToken && (
        <div
          className="mytokens-modal-overlay"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            background: "rgba(0, 0, 0, 0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
          }}
          onClick={() => {
            if (cancellingId === null) {
              setSelectedToken(null);
            }
          }}
        >
          <div
            className="mytokens-confirm-modal"
            style={{
              position: "relative",
              background: "#ffffff",
              padding: "30px",
              borderRadius: "15px",
              width: "400px",
              maxWidth: "100%",
              boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
              color: "#183153",
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-token-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="mytokens-modal-close"
              onClick={() => setSelectedToken(null)}
              disabled={cancellingId !== null}
              aria-label="Close dialog"
            >
              <X size={20} />
            </button>

            <div
              className="mytokens-modal-icon"
              style={{
                display: "flex",
                justifyContent: "center",
                color: "#dc2626",
                marginBottom: "18px",
              }}
            >
              <XCircle size={40} />
            </div>

            <h2
              id="cancel-token-title"
              style={{
                textAlign: "center",
                marginBottom: "12px",
                color: "#183153",
              }}
            >
              Cancel Queue Token?
            </h2>

            <p
              style={{
                textAlign: "center",
                color: "#64748b",
                lineHeight: 1.6,
                marginBottom: "22px",
              }}
            >
              Are you sure you want to cancel this token?
              This action cannot be undone.
            </p>

            <div
              className="mytokens-modal-token"
              style={{
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: "10px",
                padding: "15px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                marginBottom: "22px",
              }}
            >
              <span style={{ color: "#64748b", fontSize: "13px" }}>
                Token Number
              </span>
              <strong
                style={{
                  fontSize: "24px",
                  color: "#2563eb",
                }}
              >
                {selectedToken.tokenNumber}
              </strong>
            </div>

            <div
              className="mytokens-modal-actions"
              style={{
                display: "flex",
                gap: "12px",
              }}
            >
              <button
                type="button"
                className="mytokens-modal-back"
                style={{
                  flex: 1,
                  padding: "12px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  background: "#ffffff",
                  color: "#334155",
                  cursor: "pointer",
                }}
                onClick={() => setSelectedToken(null)}
                disabled={cancellingId !== null}
              >
                Keep Token
              </button>

              <button
                type="button"
                className="mytokens-modal-confirm"
                style={{
                  flex: 1,
                  padding: "12px",
                  border: "none",
                  borderRadius: "8px",
                  background: "#dc2626",
                  color: "#ffffff",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
                onClick={cancelToken}
                disabled={cancellingId !== null}
              >
                {cancellingId === selectedToken.tokenId ? (
                  <>
                    <Loader2
                      size={17}
                      className="mytokens-spinning"
                    />
                    Cancelling...
                  </>
                ) : (
                  "Yes, Cancel Token"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyTokens;
