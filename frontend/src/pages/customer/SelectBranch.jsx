
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";
import LogoutButton from "../../components/LogoutButton";
import {
  Clock,
  MapPin,
  ArrowRight,
  Building2,
  ArrowLeft,
  Landmark,
} from "lucide-react";

function SelectBranch() {
  const location = useLocation();
  const navigate = useNavigate();

  const bank = location.state?.bank;

  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadBranches() {
      if (!bank?.bankId) {
        setError("Please select a bank first.");
        setLoading(false);
        return;
      }

      try {
        const response = await api.get(`/banks/${bank.bankId}/branches`);

        if (!cancelled) {
          setBranches(response.data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load branches. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBranches();

    return () => {
      cancelled = true;
    };
  }, [bank]);

  const retryLoading = async () => {
    if (!bank?.bankId) return;

    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/banks/${bank.bankId}/branches`);
      setBranches(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load branches. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectBranch = (branch) => {
    navigate("/customer/select-service", {
      state: { bank, branch },
    });
  };

  if (!bank) {
    return (
      <div className="branch-error-page">
        <div className="branch-error-content">
          <Landmark size={45} />
          <h2>No Bank Selected</h2>
          <p>Please select a bank before choosing a branch.</p>
          <button onClick={() => navigate("/customer/select-bank")}>
            Select Bank
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="branch-page">
      <header className="branch-header">
        <div
          className="branch-brand"
          onClick={() => navigate("/customer/dashboard")}
        >
          <Clock size={28} />
          <h2>QueueLess</h2>
        </div>

        <LogoutButton />
      </header>

      <main className="branch-container">
        <button
          className="branch-back"
          onClick={() => navigate("/customer/select-bank")}
        >
          <ArrowLeft size={18} />
          Back to Banks
        </button>

        <div className="branch-progress">
          <div className="branch-progress-step completed">
            <span>1</span>
            <p>Select Bank</p>
          </div>

          <div className="branch-progress-line active"></div>

          <div className="branch-progress-step active">
            <span>2</span>
            <p>Select Branch</p>
          </div>

          <div className="branch-progress-line"></div>

          <div className="branch-progress-step">
            <span>3</span>
            <p>Select Service</p>
          </div>
        </div>

        <section className="branch-heading">
          <div className="branch-heading-icon">
            <Building2 size={30} />
          </div>

          <p className="branch-eyebrow">CHOOSE YOUR LOCATION</p>

          <h1>{bank.bankName}</h1>

          <span>
            Select the branch you want to visit for your banking service.
          </span>
        </section>

        {loading && (
          <div className="branch-message">
            <div className="branch-loader"></div>
            <p>Loading available branches...</p>
          </div>
        )}

        {error && (
          <div className="branch-error">
            <p>{error}</p>
            <button onClick={retryLoading}>Try Again</button>
          </div>
        )}

        {!loading && !error && branches.length === 0 && (
          <div className="branch-message">
            <Building2 size={35} />
            <p>No branches available for this bank.</p>
          </div>
        )}

        {!loading && !error && branches.length > 0 && (
          <>
            <div className="branch-results-heading">
              <h2>Available Branches</h2>
              <span>{branches.length} branches available</span>
            </div>

            <div className="branch-grid">
              {branches.map((branch) => (
                <button
                  className="branch-card"
                  key={branch.branchId}
                  onClick={() => handleSelectBranch(branch)}
                >
                  <div className="branch-card-top">
                    <div className="branch-card-icon">
                      <Building2 size={29} />
                    </div>

                    <span className="branch-card-arrow">
                      <ArrowRight size={20} />
                    </span>
                  </div>

                  <h3>{branch.branchName}</h3>

                  <p className="branch-location">
                    <MapPin size={17} />
                    {branch.address ||
                      branch.location ||
                      "Branch location"}
                  </p>

                  <div className="branch-card-footer">
                    <span>Select Branch</span>
                    <ArrowRight size={18} />
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        <div className="branch-help-banner">
          <Clock size={24} />
          <div>
            <h3>Choose a convenient branch</h3>
            <p>
              After selecting your branch, you can choose your banking
              service and generate a digital queue token.
            </p>
          </div>
        </div>
      </main>

      <footer className="branch-page-footer">
        © 2026 QueueLess. Smart Banking Queue Management.
      </footer>
    </div>
  );
}

export default SelectBranch;
