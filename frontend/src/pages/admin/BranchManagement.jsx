
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";

function BranchManagement() {
  const { bankId } = useParams();

  const [branches, setBranches] = useState([]);
  const [banks, setBanks] = useState([]);
  const [search, setSearch] = useState("");
  const [bankFilter, setBankFilter] = useState(bankId || "ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadBranches() {
      setLoading(true);
      setError("");

      try {
        const bankResponse = await api.get("/banks");
        const bankData = bankResponse.data || [];

        let selectedBranches = [];

        if (bankId) {
          // Load branches only for the selected bank.
          const selectedBank = bankData.find(
            (bank) => String(bank.bankId) === String(bankId)
          );

          if (!selectedBank) {
            throw new Error("Selected bank was not found.");
          }

          const branchResponse = await api.get(
            `/banks/${bankId}/branches`
          );

          selectedBranches = (branchResponse.data || []).map(
            (branch) => ({
              ...branch,
              bankName: selectedBank.bankName,
              bankId: selectedBank.bankId,
            })
          );
        } else {
          // General Branch Management: load branches across all banks.
          const branchResponses = await Promise.all(
            bankData.map((bank) =>
              api.get(`/banks/${bank.bankId}/branches`)
            )
          );

          selectedBranches = branchResponses.flatMap(
            (response, index) =>
              (response.data || []).map((branch) => ({
                ...branch,
                bankName: bankData[index].bankName,
                bankId: bankData[index].bankId,
              }))
          );
        }

        if (!cancelled) {
          setBanks(bankData);
          setBranches(selectedBranches);
          setBankFilter(bankId || "ALL");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load branch information."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadBranches();

    return () => {
      cancelled = true;
    };
  }, [bankId]);

  const filteredBranches = useMemo(() => {
    const query = search.trim().toLowerCase();

    return branches.filter((branch) => {
      const matchesSearch =
        branch.branchName?.toLowerCase().includes(query) ||
        branch.branchCode?.toLowerCase().includes(query) ||
        branch.city?.toLowerCase().includes(query) ||
        branch.bankName?.toLowerCase().includes(query);

      const matchesBank =
        bankFilter === "ALL" ||
        String(branch.bankId) === String(bankFilter);

      return matchesSearch && matchesBank;
    });
  }, [branches, search, bankFilter]);

  const activeBranches = branches.filter(
    (branch) => branch.isActive
  ).length;

  const selectedBank = banks.find(
    (bank) => String(bank.bankId) === String(bankId)
  );

  return (
    <div className="branch-management-page">
      <header className="branch-management-header">
        <div>
          <Link to="/admin/dashboard" className="admin-back-link">
            ← Back to Dashboard
          </Link>

          <p className="admin-page-label">ADMINISTRATION</p>

          <h1>
            {selectedBank
              ? `${selectedBank.bankName} Branches`
              : "Branch Management"}
          </h1>

          <p>
            {selectedBank
              ? `View branches registered under ${selectedBank.bankName}.`
              : "View and manage branches across registered banks."}
          </p>
        </div>

        <Link to="/admin/banks" className="branch-back-button">
          View Banks
        </Link>
      </header>

      <section className="branch-summary-grid">
        <div className="branch-summary-card">
          <span>🏢</span>
          <p>Total Branches</p>
          <h2>{branches.length}</h2>
        </div>

        <div className="branch-summary-card">
          <span>✅</span>
          <p>Active Branches</p>
          <h2>{activeBranches}</h2>
        </div>

        <div className="branch-summary-card">
          <span>🏦</span>
          <p>{selectedBank ? "Selected Bank" : "Registered Banks"}</p>
          <h2>
            {selectedBank ? selectedBank.bankName : banks.length}
          </h2>
        </div>
      </section>

      <section className="branch-list-section">
        <div className="branch-list-heading">
          <h2>
            {selectedBank ? "Bank Branches" : "Registered Branches"}
          </h2>

          <span>{filteredBranches.length} branches found</span>
        </div>

        <div className="branch-filters">
          <input
            type="text"
            placeholder="Search branch, bank, code or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {!bankId && (
            <select
              value={bankFilter}
              onChange={(e) => setBankFilter(e.target.value)}
            >
              <option value="ALL">All Banks</option>

              {banks.map((bank) => (
                <option
                  key={bank.bankId}
                  value={String(bank.bankId)}
                >
                  {bank.bankName}
                </option>
              ))}
            </select>
          )}
        </div>

        {error && <p className="branch-error">{error}</p>}

        {loading ? (
          <p className="branch-loading">Loading branches...</p>
        ) : (
          <div className="branch-cards-grid">
            {filteredBranches.map((branch) => (
              <article
                className="branch-management-card"
                key={branch.branchId}
              >
                <div className="branch-card-top">
                  <span className="branch-card-icon">🏢</span>

                  <span
                    className={
                      branch.isActive
                        ? "branch-status active"
                        : "branch-status inactive"
                    }
                  >
                    {branch.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <h3>{branch.branchName}</h3>

                <p className="branch-bank-name">
                  {branch.bankName}
                </p>

                <div className="branch-details">
                  <p>
                    <strong>Branch ID:</strong> #{branch.branchId}
                  </p>

                  <p>
                    <strong>Branch Code:</strong> {branch.branchCode}
                  </p>

                  <p>
                    <strong>Address:</strong> {branch.address || "—"}
                  </p>

                  <p>
                    <strong>Location:</strong>{" "}
                    {[branch.city, branch.state, branch.pincode]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </p>

                  <p>
                    <strong>Phone:</strong> {branch.phone || "—"}
                  </p>
                </div>

                <div className="branch-card-footer">
                  <span>Bank ID: #{branch.bankId}</span>
                </div>
              </article>
            ))}

            {!error && filteredBranches.length === 0 && (
              <div className="branch-empty">
                <h3>
                  {search
                    ? "No matching branches found"
                    : "No branches available"}
                </h3>

                <p>
                  {search
                    ? "Try another search term."
                    : "No branches have been registered under this bank yet."}
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default BranchManagement;
