
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";
import LogoutButton from "../../components/LogoutButton";
import {
  Clock,
  ArrowLeft,
  ArrowRight,
  Wallet,
  Banknote,
  FileText,
  UserPlus,
  HandCoins,
  CreditCard,
  CheckCircle,
  X,
  Building2,
} from "lucide-react";

const serviceIcons = {
  "Cash Withdrawal": Wallet,
  "Cash Deposit": Banknote,
  "Cheque Deposit": FileText,
  "Account Opening and KYC": UserPlus,
  "Loan Enquiry": HandCoins,
  "ATM Card Application": CreditCard,
};

function SelectService() {
  const location = useLocation();
  const navigate = useNavigate();

  const { bank, branch } = location.state || {};

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadServices() {
      if (!branch?.branchId) {
        setError("Please select a branch first.");
        setLoading(false);
        return;
      }

      try {
        const response = await api.get(
          `/branches/${branch.branchId}/services`
        );

        if (!cancelled) {
          setServices(response.data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load services. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadServices();

    return () => {
      cancelled = true;
    };
  }, [branch]);

  const retryLoading = async () => {
    if (!branch?.branchId) return;

    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        `/branches/${branch.branchId}/services`
      );
      setServices(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load services. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectService = (service) => {
    setSelectedService(service);
  };

  const confirmService = () => {
    if (!selectedService) return;

    navigate("/customer/token-details", {
      state: {
        bank,
        branch,
        service: selectedService,
      },
    });
  };

  if (!branch) {
    return (
      <div className="service-error-page">
        <div className="service-error-content">
          <Building2 size={45} />
          <h2>No Branch Selected</h2>
          <p>Please select a bank and branch first.</p>
          <button onClick={() => navigate("/customer/select-bank")}>
            Select Bank
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="service-page">
      <header className="service-header">
        <div
          className="service-brand"
          onClick={() => navigate("/customer/dashboard")}
        >
          <Clock size={28} />
          <h2>QueueLess</h2>
        </div>

        <LogoutButton />
      </header>

      <main className="service-container">
        <button
          className="service-back"
          onClick={() =>
            navigate("/customer/select-branch", {
              state: { bank },
            })
          }
        >
          <ArrowLeft size={18} />
          Back to Branches
        </button>

        <div className="service-progress">
          <div className="service-progress-step completed">
            <span>1</span>
            <p>Select Bank</p>
          </div>

          <div className="service-progress-line active"></div>

          <div className="service-progress-step completed">
            <span>2</span>
            <p>Select Branch</p>
          </div>

          <div className="service-progress-line active"></div>

          <div className="service-progress-step active">
            <span>3</span>
            <p>Select Service</p>
          </div>
        </div>

        <section className="service-heading">
          <div className="service-heading-icon">
            <Building2 size={30} />
          </div>

          <p className="service-eyebrow">CHOOSE BANKING SERVICE</p>

          <h1>Select Your Service</h1>

          <span>
            {bank?.bankName || "Your Bank"} · {branch.branchName}
          </span>

          <p className="service-instruction">
            Select the banking service you need to generate your queue token.
          </p>
        </section>

        {loading && (
          <div className="service-message">
            <div className="service-loader"></div>
            <p>Loading available services...</p>
          </div>
        )}

        {!loading && error && (
          <div className="service-error">
            <p>{error}</p>
            <button onClick={retryLoading}>Try Again</button>
          </div>
        )}

        {!loading && !error && services.length === 0 && (
          <div className="service-message service-empty">
            <FileText size={38} />
            <h3>No Services Available</h3>
            <p>
              There are currently no banking services available at this branch.
              Please select another branch.
            </p>
            <button
              onClick={() =>
                navigate("/customer/select-branch", {
                  state: { bank },
                })
              }
            >
              Choose Another Branch
            </button>
          </div>
        )}

        {!loading && !error && services.length > 0 && (
          <>
            <div className="service-results-heading">
              <h2>Available Banking Services</h2>
              <span>{services.length} services available</span>
            </div>

            <div className="service-grid">
              {services.map((service) => {
                const Icon =
                  serviceIcons[service.serviceName] || FileText;

                return (
                  <button
                    className="service-card"
                    key={service.branchServiceId}
                    onClick={() => handleSelectService(service)}
                  >
                    <div className="service-card-top">
                      <div className="service-icon">
                        <Icon size={29} />
                      </div>

                      <ArrowRight
                        size={20}
                        className="service-card-arrow"
                      />
                    </div>

                    <h3>{service.serviceName}</h3>

                    <p className="service-description">
                      {service.description || "Banking service"}
                    </p>

                    <div className="service-time">
                      <Clock size={16} />
                      <span>
                        Average time: {service.averageServiceTime} minutes
                      </span>
                    </div>

                    <div className="service-card-footer">
                      <span>Select Service</span>
                      <ArrowRight size={18} />
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="service-help-banner">
          <Clock size={24} />
          <div>
            <h3>Plan your banking visit</h3>
            <p>
              Average service time helps you understand how long your
              banking transaction may take.
            </p>
          </div>
        </div>
      </main>

      <footer className="service-page-footer">
        © 2026 QueueLess. Smart Banking Queue Management.
      </footer>

      {selectedService && (
        <div
          className="service-modal-overlay"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="service-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-confirm-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="service-modal-close"
              onClick={() => setSelectedService(null)}
              aria-label="Close confirmation"
            >
              <X size={21} />
            </button>

            <div className="service-modal-icon">
              <CheckCircle size={32} />
            </div>

            <h2 id="service-confirm-title">Confirm Your Service</h2>

            <p>
              You selected the following banking service:
            </p>

            <div className="service-confirm-details">
              <h3>{selectedService.serviceName}</h3>
              <p>{bank?.bankName}</p>
              <p>{branch.branchName}</p>
              <span>
                <Clock size={15} />
                Average time: {selectedService.averageServiceTime} minutes
              </span>
            </div>

            <p className="service-modal-question">
              Do you want to continue with this service?
            </p>

            <div className="service-modal-actions">
              <button
                className="service-modal-cancel"
                onClick={() => setSelectedService(null)}
              >
                Go Back
              </button>

              <button
                className="service-modal-confirm"
                onClick={confirmService}
              >
                Continue <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SelectService;
