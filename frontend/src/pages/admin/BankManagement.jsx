
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function BankManagement() {
  const [banks, setBanks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadBanks = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await api.get("/banks");
      setBanks(response.data || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load banks. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function fetchBanks() {
      try {
        const response = await api.get("/banks");

        if (!cancelled) {
          setBanks(response.data || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load banks. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchBanks();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredBanks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return banks.filter(
      (bank) =>
        bank.bankName?.toLowerCase().includes(query) ||
        bank.bankCode?.toLowerCase().includes(query)
    );
  }, [banks, search]);

  return (
    <div className="bank-management-page">
      <header className="bank-management-header">
        <div>
          <Link to="/admin/dashboard" className="admin-back-link">
            ← Back to Dashboard
          </Link>

          <p className="admin-page-label">ADMINISTRATION</p>
          <h1>Bank Management</h1>
          <p className="bank-header-description">
            View and explore banks registered in QueueLess.
          </p>
        </div>

        <button
          className="bank-refresh-button"
          onClick={() => loadBanks(true)}
          disabled={loading || refreshing}
        >
          {refreshing ? "Refreshing..." : "↻ Refresh"}
        </button>
      </header>

      <section className="bank-summary-grid">
        <div className="bank-summary-card">
          <div className="bank-summary-icon">🏦</div>
          <div>
            <p>Registered Banks</p>
            <h2>{banks.length}</h2>
            <span>Available in QueueLess</span>
          </div>
        </div>

        <div className="bank-summary-card">
          <div className="bank-summary-icon">🔎</div>
          <div>
            <p>Search Results</p>
            <h2>{filteredBanks.length}</h2>
            <span>Matching banks</span>
          </div>
        </div>
      </section>

      <section className="bank-list-section">
        <div className="bank-list-heading">
          <div>
            <h2>Registered Banks</h2>
            <p>Explore the banks and their available branches.</p>
          </div>

          <span className="bank-count-label">
            {filteredBanks.length} found
          </span>
        </div>

        <div className="bank-search-wrapper">
          <span>🔍</span>
          <input
            className="bank-search-input"
            type="text"
            placeholder="Search by bank name or bank code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              className="bank-clear-search"
              onClick={() => setSearch("")}
              type="button"
            >
              Clear
            </button>
          )}
        </div>

        {error && (
          <div className="bank-error-box">
            <p>{error}</p>
            <button onClick={() => loadBanks()}>Try Again</button>
          </div>
        )}

        {loading ? (
          <div className="bank-loading-container">
            <div className="bank-spinner"></div>
            <p>Loading registered banks...</p>
          </div>
        ) : (
          <div className="bank-cards-grid">
            {filteredBanks.map((bank) => (
              <article className="bank-card" key={bank.bankId}>
                <div className="bank-card-top">
                  <div className="bank-icon">🏦</div>
                  <span className="bank-active-label">
                    <span className="bank-status-dot"></span>
                    Active
                  </span>
                </div>

                <h3>{bank.bankName}</h3>

                <p className="bank-code">
                  Bank Code: <strong>{bank.bankCode}</strong>
                </p>

                <p className="bank-description">
                  {bank.description || "No description available."}
                </p>

                <div className="bank-card-footer">
                  <span>Bank ID: #{bank.bankId}</span>

                  <Link to={`/admin/banks/${bank.bankId}/branches`}>
                    View Branches →
                  </Link>
                </div>
              </article>
            ))}

            {!error && filteredBanks.length === 0 && (
              <div className="bank-empty-state">
                <div>🏦</div>
                <h3>{search ? "No matching banks found" : "No banks available"}</h3>
                <p>
                  {search
                    ? "Try searching with another bank name or code."
                    : "There are currently no registered banks."}
                </p>

                {search && (
                  <button onClick={() => setSearch("")}>
                    Clear Search
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      <footer className="bank-management-footer">
        <p>QueueLess Admin Portal · Bank Management</p>
      </footer>
    </div>
  );
}

export default BankManagement;
