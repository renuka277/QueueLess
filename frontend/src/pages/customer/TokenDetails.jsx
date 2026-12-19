
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";
import LogoutButton from "../../components/LogoutButton";
import {
  Clock,
  ArrowLeft,
  ArrowRight,
  Building2,
  Landmark,
  Ticket,
  CheckCircle,
  Loader2,
  X,
  ShieldCheck,
} from "lucide-react";

function TokenDetails() {
  const location = useLocation();
  const navigate = useNavigate();

  const { bank, branch, service } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  if (!bank || !branch || !service) {
    return (
      <div className="token-error-page">
        <div className="token-missing-card">
          <Ticket size={45} />
          <h2>Booking Details Missing</h2>
          <p>Please start the booking process again.</p>
          <button
            onClick={() => navigate("/customer/select-bank")}
          >
            Start Again
          </button>
        </div>
      </div>
    );
  }

  const generateToken = async () => {
    if (!service.branchServiceId) {
      setError("Invalid service details. Please select the service again.");
      setShowConfirmation(false);
      return;
    }

    setLoading(true);
    setError("");
    setShowConfirmation(false);

    try {
      const response = await api.post("/tokens/generate", {
        branchServiceId: service.branchServiceId,
      });

      setToken(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Unable to generate token. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (token) {
    const estimatedWait =
      token.estimatedWaitTime ?? token.estimatedWaitMinutes;

    return (
      <div className="token-page">
        <header className="token-header">
          <div
            className="token-brand"
            onClick={() => navigate("/customer/dashboard")}
          >
            <Clock size={28} />
            <h2>QueueLess</h2>
          </div>
          <LogoutButton />
        </header>

        <main className="token-container">
          <div className="token-success-card">
            <div className="token-success-icon-wrapper">
              <CheckCircle size={58} />
            </div>

            <p className="token-success-label">BOOKING CONFIRMED</p>

            <h1>Token Generated Successfully!</h1>

            <p className="token-success-description">
              Your banking queue token has been created successfully.
            </p>

            <div className="generated-token">
              <span>YOUR TOKEN NUMBER</span>
              <h2>{token.tokenNumber || "Generated"}</h2>
              <p>Keep this number for your bank visit.</p>
            </div>

            <div className="generated-token-details">
              <div>
                <span>Bank</span>
                <strong>{bank.bankName}</strong>
              </div>

              <div>
                <span>Branch</span>
                <strong>{branch.branchName}</strong>
              </div>

              <div>
                <span>Service</span>
                <strong>{service.serviceName}</strong>
              </div>

              <div>
                <span>Status</span>
                <strong className="token-status-value">
                  {token.status || "WAITING"}
                </strong>
              </div>

              <div>
                <span>Queue Position</span>
                <strong>
                  {token.queuePosition ?? "Calculating..."}
                </strong>
              </div>

              <div>
                <span>Estimated Wait</span>
                <strong>
                  {estimatedWait != null
                    ? `${estimatedWait} minutes`
                    : "Calculating..."}
                </strong>
              </div>
            </div>

            <button
              className="token-primary-button"
              onClick={() => navigate("/customer/my-tokens")}
            >
              View My Tokens
            </button>

            <button
              className="token-secondary-button"
              onClick={() => navigate("/customer/dashboard")}
            >
              Back to Dashboard
            </button>
          </div>
        </main>

        <footer className="token-page-footer">
          © 2026 QueueLess. Smart Banking Queue Management.
        </footer>
      </div>
    );
  }

  return (
    <div className="token-page">
      <header className="token-header">
        <div
          className="token-brand"
          onClick={() => navigate("/customer/dashboard")}
        >
          <Clock size={28} />
          <h2>QueueLess</h2>
        </div>
        <LogoutButton />
      </header>

      <main className="token-container">
        <button
          className="token-back"
          onClick={() =>
            navigate("/customer/select-service", {
              state: { bank, branch },
            })
          }
          disabled={loading}
        >
          <ArrowLeft size={18} />
          Back to Services
        </button>

        <div className="token-progress">
          <div className="token-progress-step completed">
            <span>1</span>
            <p>Select Bank</p>
          </div>

          <div className="token-progress-line active"></div>

          <div className="token-progress-step completed">
            <span>2</span>
            <p>Select Branch</p>
          </div>

          <div className="token-progress-line active"></div>

          <div className="token-progress-step completed">
            <span>3</span>
            <p>Select Service</p>
          </div>

          <div className="token-progress-line active"></div>

          <div className="token-progress-step active">
            <span>4</span>
            <p>Confirm</p>
          </div>
        </div>

        <section className="token-heading">
          <div className="token-heading-icon">
            <Ticket size={30} />
          </div>

          <p>FINAL BOOKING STEP</p>
          <h1>Confirm Your Booking</h1>

          <span>
            Review your banking details before generating your queue token.
          </span>
        </section>

        <div className="token-details-card">
          <div className="token-details-title">
            <Ticket size={27} />
            <div>
              <h2>Booking Summary</h2>
              <p>Review your selected banking details</p>
            </div>
          </div>

          <div className="token-detail-row">
            <Landmark size={22} />
            <div>
              <span>Selected Bank</span>
              <h3>{bank.bankName}</h3>
            </div>
          </div>

          <div className="token-detail-row">
            <Building2 size={22} />
            <div>
              <span>Selected Branch</span>
              <h3>{branch.branchName}</h3>
            </div>
          </div>

          <div className="token-detail-row">
            <Ticket size={22} />
            <div>
              <span>Banking Service</span>
              <h3>{service.serviceName}</h3>
            </div>
          </div>

          <div className="token-detail-row">
            <Clock size={22} />
            <div>
              <span>Average Service Time</span>
              <h3>{service.averageServiceTime} minutes</h3>
            </div>
          </div>

          <div className="token-detail-row">
            <ShieldCheck size={22} />
            <div>
              <span>Branch Service ID</span>
              <h3>{service.branchServiceId}</h3>
            </div>
          </div>

          {error && (
            <div className="token-error" role="alert">
              <p>{error}</p>
            </div>
          )}

          <button
            className="token-primary-button"
            onClick={() => {
              setError("");
              setShowConfirmation(true);
            }}
            disabled={loading}
          >
            Confirm & Generate Token
            <ArrowRight size={18} />
          </button>

          <p className="token-note">
            Please verify your details before confirming your booking.
          </p>
        </div>
      </main>

      <footer className="token-page-footer">
        © 2026 QueueLess. Smart Banking Queue Management.
      </footer>

      {showConfirmation && (
        <div
          className="token-modal-overlay"
          onClick={() => {
            if (!loading) setShowConfirmation(false);
          }}
        >
          <div
            className="token-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="token-confirm-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="token-modal-close"
              onClick={() => setShowConfirmation(false)}
              disabled={loading}
              aria-label="Close confirmation"
            >
              <X size={21} />
            </button>

            <div className="token-modal-icon">
              <Ticket size={32} />
            </div>

            <h2 id="token-confirm-title">
              Confirm Token Generation
            </h2>

            <p>
              Are you sure you want to generate a queue token for this
              banking service?
            </p>

            <div className="token-modal-summary">
              <strong>{service.serviceName}</strong>
              <span>{bank.bankName}</span>
              <span>{branch.branchName}</span>
            </div>

            <div className="token-modal-actions">
              <button
                className="token-modal-cancel"
                onClick={() => setShowConfirmation(false)}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                className="token-modal-confirm"
                onClick={generateToken}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="token-spinner" />
                    Generating...
                  </>
                ) : (
                  <>
                    Yes, Generate Token
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TokenDetails;
