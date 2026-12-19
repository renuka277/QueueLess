
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function BankingServices() {
  const [banks, setBanks] = useState([]);
  const [branches, setBranches] = useState([]);
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [bankFilter, setBankFilter] = useState("ALL");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadServices() {
      try {
        const bankResponse = await api.get("/banks");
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

        const allMappings = serviceGroups.flat();

        if (!cancelled) {
          setBanks(bankData);
          setBranches(allBranches);
          setServices(allMappings);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "Unable to load banking services."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadServices();

    return () => {
      cancelled = true;
    };
  }, []);

  const uniqueServices = useMemo(() => {
    const serviceMap = new Map();

    services.forEach((service) => {
      if (!serviceMap.has(service.serviceId)) {
        serviceMap.set(service.serviceId, service);
      }
    });

    return Array.from(serviceMap.values());
  }, [services]);

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const matchesSearch =
        service.serviceName?.toLowerCase().includes(search.toLowerCase()) ||
        service.serviceCode?.toLowerCase().includes(search.toLowerCase()) ||
        service.bankName?.toLowerCase().includes(search.toLowerCase()) ||
        service.branchName?.toLowerCase().includes(search.toLowerCase());

      const matchesBank =
        bankFilter === "ALL" ||
        String(service.bankId) === bankFilter;

      const matchesBranch =
        branchFilter === "ALL" ||
        String(service.branchId) === branchFilter;

      return matchesSearch && matchesBank && matchesBranch;
    });
  }, [services, search, bankFilter, branchFilter]);

  const availableCount = services.filter(
    (service) => service.isAvailable !== false
  ).length;

  const selectedBranches = branches.filter(
    (branch) =>
      bankFilter === "ALL" || String(branch.bankId) === bankFilter
  );

  return (
    <div className="services-management-page">
      <header className="services-management-header">
        <div>
          <Link to="/admin/dashboard" className="admin-back-link">
            ← Back to Dashboard
          </Link>
          <p className="admin-page-label">ADMINISTRATION</p>
          <h1>Banking Services Management</h1>
          <p>Manage banking services across all registered branches.</p>
        </div>
      </header>

      <section className="services-summary-grid">
        <div className="services-summary-card">
          <span>💼</span>
          <p>Total Services</p>
          <h2>{uniqueServices.length}</h2>
        </div>

        <div className="services-summary-card">
          <span>🏢</span>
          <p>Branches</p>
          <h2>{branches.length}</h2>
        </div>

        <div className="services-summary-card">
          <span>🔗</span>
          <p>Service Assignments</p>
          <h2>{services.length}</h2>
        </div>

        <div className="services-summary-card">
          <span>✅</span>
          <p>Available Services</p>
          <h2>{availableCount}</h2>
        </div>
      </section>

      <section className="services-catalog-section">
        <div className="services-section-heading">
          <h2>Banking Service Catalog</h2>
          <span>{uniqueServices.length} services</span>
        </div>

        <div className="services-catalog-grid">
          {uniqueServices.map((service) => (
            <article className="service-catalog-card" key={service.serviceId}>
              <span className="service-catalog-icon">💳</span>
              <h3>{service.serviceName}</h3>
              <p>Code: {service.serviceCode}</p>
              <p>{service.description || "No description available."}</p>
              <strong>
                ⏱ {service.averageServiceTime} minutes average
              </strong>
            </article>
          ))}
        </div>
      </section>

      <section className="services-availability-section">
        <div className="services-section-heading">
          <h2>Branch-wise Service Availability</h2>
          <span>{filteredServices.length} assignments found</span>
        </div>

        <div className="services-filters">
          <input
            placeholder="Search service, bank or branch..."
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
              <option
                key={branch.branchId}
                value={String(branch.branchId)}
              >
                {branch.branchName}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="services-error">{error}</p>}

        {loading ? (
          <p className="services-loading">Loading services...</p>
        ) : (
          <div className="services-table-wrapper">
            <table className="services-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Code</th>
                  <th>Bank</th>
                  <th>Branch</th>
                  <th>Average Time</th>
                  <th>Availability</th>
                </tr>
              </thead>

              <tbody>
                {filteredServices.map((service) => (
                  <tr key={service.branchServiceId}>
                    <td>
                      <strong>{service.serviceName}</strong>
                      <small>{service.description}</small>
                    </td>
                    <td>{service.serviceCode}</td>
                    <td>{service.bankName}</td>
                    <td>{service.branchName}</td>
                    <td>{service.averageServiceTime} min</td>
                    <td>
                      <span
                        className={
                          service.isAvailable !== false
                            ? "service-available"
                            : "service-unavailable"
                        }
                      >
                        {service.isAvailable !== false
                          ? "Available"
                          : "Unavailable"}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredServices.length === 0 && (
                  <tr>
                    <td colSpan="6" className="services-empty">
                      No service assignments found.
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

export default BankingServices;
