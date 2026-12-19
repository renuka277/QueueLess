
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function TokenMonitoring() {
  const [tokens, setTokens] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  async function loadTokens(isRefresh = false) {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await api.get("/tokens/admin/all");
      setTokens(response.data || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load tokens."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchTokens() {
      try {
        const response = await api.get("/tokens/admin/all");

        if (!cancelled) {
          setTokens(response.data || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Unable to load tokens."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchTokens();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredTokens = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tokens.filter((token) => {
      const matchesSearch =
        token.tokenNumber?.toLowerCase().includes(query) ||
        String(token.tokenId).includes(query) ||
        String(token.userId).includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        token.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tokens, search, statusFilter]);

  const statusCounts = {
    WAITING: tokens.filter((t) => t.status === "WAITING").length,
    CALLED: tokens.filter((t) => t.status === "CALLED").length,
    SERVING: tokens.filter((t) => t.status === "SERVING").length,
    COMPLETED: tokens.filter((t) => t.status === "COMPLETED").length,
    CANCELLED: tokens.filter((t) => t.status === "CANCELLED").length,
    SKIPPED: tokens.filter((t) => t.status === "SKIPPED").length,
  };

  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <div className="token-monitoring-page">
      <header>
        <Link to="/admin/dashboard" className="admin-back-link">
          ← Back to Dashboard
        </Link>

        <p className="admin-page-label">ADMINISTRATION</p>
        <h1>Token Monitoring</h1>
        <p>Monitor all customer tokens across QueueLess.</p>
      </header>

      <section className="token-monitoring-summary">
        <div>
          <h3>{tokens.length}</h3>
          <p>Total Tokens</p>
        </div>

        <div>
          <h3>{statusCounts.WAITING}</h3>
          <p>Waiting</p>
        </div>

        <div>
          <h3>{statusCounts.CALLED + statusCounts.SERVING}</h3>
          <p>In Progress</p>
        </div>

        <div>
          <h3>{statusCounts.COMPLETED}</h3>
          <p>Completed</p>
        </div>
      </section>

      <section className="token-monitoring-list">
        <div className="token-monitoring-heading">
          <h2>All Customer Tokens</h2>

          <button
            onClick={() => loadTokens(true)}
            disabled={refreshing || loading}
          >
            {refreshing ? "Refreshing..." : "↻ Refresh"}
          </button>
        </div>

        <div className="token-monitoring-filters">
          <input
            type="text"
            placeholder="Search token number, token ID or customer ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="WAITING">Waiting</option>
            <option value="CALLED">Called</option>
            <option value="SERVING">Serving</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="SKIPPED">Skipped</option>
          </select>
        </div>

        {error && (
          <div className="token-monitoring-error">
            {error}
            <button onClick={() => loadTokens()}>Retry</button>
          </div>
        )}

        {loading ? (
          <p>Loading tokens...</p>
        ) : (
          <>
            <p className="token-monitoring-count">
              {filteredTokens.length} tokens found
            </p>

            <div className="token-monitoring-table-wrapper">
              <table className="token-monitoring-table">
                <thead>
                  <tr>
                    <th>Token ID</th>
                    <th>Token Number</th>
                    <th>Customer ID</th>
                    <th>Service ID</th>
                    <th>Queue Position</th>
                    <th>Status</th>
                    <th>Generated At</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTokens.map((token) => (
                    <tr key={token.tokenId}>
                      <td>#{token.tokenId}</td>
                      <td><strong>{token.tokenNumber}</strong></td>
                      <td>{token.userId}</td>
                      <td>{token.branchServiceId}</td>
                      <td>{token.queuePosition ?? "—"}</td>
                      <td>
                        <span
                          className={`token-monitoring-status ${token.status?.toLowerCase()}`}
                        >
                          {token.status}
                        </span>
                      </td>
                      <td>{formatDate(token.generatedAt)}</td>
                    </tr>
                  ))}

                  {filteredTokens.length === 0 && (
                    <tr>
                      <td colSpan="7">
                        {search || statusFilter !== "ALL"
                          ? "No matching tokens found."
                          : "No tokens have been generated yet."}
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

export default TokenMonitoring;
