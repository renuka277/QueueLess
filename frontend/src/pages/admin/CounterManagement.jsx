
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function CounterManagement() {
  const [counters, setCounters] = useState([]);
  const [search, setSearch] = useState("");
  const [bankFilter, setBankFilter] = useState("ALL");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [banks, setBanks] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCounters() {
      try {
        const [counterResponse, bankResponse] = await Promise.all([
          api.get("/admin/counters"),
          api.get("/banks"),
        ]);

        const bankData = bankResponse.data;

        const branchGroups = await Promise.all(
          bankData.map(async (bank) => {
            const response = await api.get(
              `/banks/${bank.bankId}/branches`
            );

            return response.data.map((branch) => ({
              ...branch,
              bankId: bank.bankId,
              bankName: bank.bankName,
            }));
          })
        );

        const allBranches = branchGroups.flat();

        const serviceGroups = await Promise.all(
          allBranches.map(async (branch) => {
            const response = await api.get(
              `/branches/${branch.branchId}/services`
            );

            return response.data.map((service) => ({
              ...service,
              branchId: branch.branchId,
              branchName: branch.branchName,
              bankId: branch.bankId,
              bankName: branch.bankName,
            }));
          })
        );

        const serviceMap = new Map(
          serviceGroups.flat().map((service) => [
            service.branchServiceId,
            service,
          ])
        );

        const enrichedCounters = counterResponse.data.map((counter) => {
          const service = serviceMap.get(counter.branchServiceId);

          return {
            ...counter,
            serviceName: service?.serviceName || "Unknown service",
            branchName: service?.branchName || "Unknown branch",
            bankName: service?.bankName || "Unknown bank",
            branchId: service?.branchId,
            bankId: service?.bankId,
          };
        });

        if (!cancelled) {
          setCounters(enrichedCounters);
          setBanks(bankData);
          setBranches(allBranches);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "Unable to load counters."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCounters();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredCounters = useMemo(() => {
    return counters.filter((counter) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        counter.counterName?.toLowerCase().includes(searchText) ||
        counter.counterCode?.toLowerCase().includes(searchText) ||
        counter.serviceName?.toLowerCase().includes(searchText) ||
        counter.branchName?.toLowerCase().includes(searchText) ||
        counter.bankName?.toLowerCase().includes(searchText);

      const matchesBank =
  bankFilter === "ALL" ||
  Number(counter.bankId) === Number(bankFilter);

      const matchesBranch =
        branchFilter === "ALL" ||
        String(counter.branchId) === branchFilter;

      return matchesSearch && matchesBank && matchesBranch;
    });
  }, [counters, search, bankFilter, branchFilter]);

  const selectedBranches = branches.filter(
    (branch) =>
      bankFilter === "ALL" || String(branch.bankId) === bankFilter
  );

  const activeCount = counters.filter(
    (counter) => counter.counterStatus === "ACTIVE"
  ).length;

  return (
    <div className="counter-management-page">
      <header className="counter-management-header">
        <div>
          <Link to="/admin/dashboard" className="admin-back-link">
            ← Back to Dashboard
          </Link>
          <p className="admin-page-label">ADMINISTRATION</p>
          <h1>Counter Management</h1>
          <p>View and monitor service counters across all branches.</p>
        </div>
      </header>

      <section className="counter-summary-grid">
        <div className="counter-summary-card">
          <span>🖥️</span>
          <p>Active Counters</p>
          <h2>{activeCount}</h2>
        </div>

        <div className="counter-summary-card">
          <span>🏢</span>
          <p>Branches</p>
          <h2>{branches.length}</h2>
        </div>

        <div className="counter-summary-card">
          <span>🏦</span>
          <p>Registered Banks</p>
          <h2>{banks.length}</h2>
        </div>
      </section>

      <section className="counter-list-section">
        <div className="counter-list-heading">
          <h2>Registered Counters</h2>
          <span>{filteredCounters.length} counters found</span>
        </div>

        <div className="counter-filters">
          <input
            placeholder="Search counter, service, bank or branch..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={bankFilter}
            onChange={(e) => {
              setBankFilter(e.target.value);
              setBranchFilter("ALL");
            }}
          >
            <option value="ALL">All Banks</option>
            {banks.map((bank) => (
              <option key={bank.bankId} value={String(bank.bankId)}>
                {bank.bankName}
              </option>
            ))}
          </select>

          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
          >
            <option value="ALL">All Branches</option>
            {selectedBranches.map((branch) => (
              <option key={branch.branchId} value={String(branch.branchId)}>
                {branch.branchName}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="counter-error">{error}</p>}

        {loading ? (
          <p className="counter-loading">Loading counters...</p>
        ) : (
          <div className="counter-table-wrapper">
            <table className="counter-table">
              <thead>
                <tr>
                  <th>Counter ID</th>
                  <th>Counter Details</th>
                  <th>Bank</th>
                  <th>Branch</th>
                  <th>Banking Service</th>
                  <th>Branch Service ID</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredCounters.map((counter) => (
                  <tr key={counter.counterId}>
                    <td>#{counter.counterId}</td>
                    <td>
                      <strong>{counter.counterName}</strong>
                      <small>{counter.counterCode}</small>
                    </td>
                    <td>{counter.bankName}</td>
                    <td>{counter.branchName}</td>
                    <td>{counter.serviceName}</td>
                    <td>{counter.branchServiceId}</td>
                    <td>
                      <span className="counter-active-status">
                        {counter.counterStatus}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredCounters.length === 0 && (
                  <tr>
                    <td colSpan="7" className="counter-empty">
                      No counters found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default CounterManagement;
