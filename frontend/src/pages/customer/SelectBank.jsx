
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import LogoutButton from "../../components/LogoutButton";
import {
  Clock,
  ArrowRight,
  ArrowLeft,
  Landmark,
  Building2,
} from "lucide-react";

function SelectBank() {
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function loadBanks() {
      try {
        const response = await api.get("/banks");

        if (!cancelled) {
          setBanks(response.data);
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
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBanks();

    return () => {
      cancelled = true;
    };
  }, []);

  const retryLoading = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/banks");
      setBanks(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load banks. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectBank = (bank) => {
    navigate("/customer/select-branch", {
      state: { bank },
    });
  };

  return (
    <div className="bank-page">
      <header className="bank-header">
        <div
          className="bank-brand"
          onClick={() => navigate("/customer/dashboard")}
        >
          <Clock size={28} />
          <h2>QueueLess</h2>
        </div>

        <LogoutButton />
      </header>

      <main className="bank-container">
        <button
          className="bank-back-button"
          onClick={() => navigate("/customer/dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="bank-progress">
          <div className="bank-progress-step active">
            <span>1</span>
            <p>Select Bank</p>
          </div>

          <div className="bank-progress-line"></div>

          <div className="bank-progress-step">
            <span>2</span>
            <p>Select Branch</p>
          </div>

          <div className="bank-progress-line"></div>

          <div className="bank-progress-step">
            <span>3</span>
            <p>Select Service</p>
          </div>
        </div>

        <section className="bank-heading">
          <div className="bank-heading-icon">
            <Landmark size={30} />
          </div>

          <p className="bank-eyebrow">BOOK YOUR QUEUE TOKEN</p>

          <h1>Select Your Bank</h1>

          <span>
            Choose your preferred bank to explore its available branches
            and banking services.
          </span>
        </section>

        {loading && (
          <div className="bank-message">
            <div className="bank-loader"></div>
            <p>Loading available banks...</p>
          </div>
        )}

        {error && (
          <div className="bank-error">
            <p>{error}</p>
            <button onClick={retryLoading}>Try Again</button>
          </div>
        )}

        {!loading && !error && banks.length === 0 && (
          <div className="bank-message">
            <Building2 size={35} />
            <p>No banks are currently available.</p>
          </div>
        )}

        {!loading && !error && banks.length > 0 && (
          <>
            <div className="bank-results-heading">
              <h2>Available Banks</h2>
              <span>{banks.length} banks available</span>
            </div>

            <div className="bank-grid">
              {banks.map((bank) => (
                <button
                  key={bank.bankId}
                  className="bank-card"
                  onClick={() => handleSelectBank(bank)}
                >
                  <div className="bank-card-top">
                    <div className="bank-card-icon">
                      <Landmark size={29} />
                    </div>

                    <span className="bank-card-arrow">
                      <ArrowRight size={20} />
                    </span>
                  </div>

                  <div className="bank-card-content">
                    <h3>{bank.bankName}</h3>

                    <p>
                      Explore branches and available banking services.
                    </p>
                  </div>

                  <div className="bank-card-footer">
                    <span>Select Bank</span>
                    <ArrowRight size={17} />
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        <div className="bank-help-banner">
          <div className="bank-help-icon">
            <Clock size={23} />
          </div>

          <div>
            <h3>Save time with QueueLess</h3>
            <p>
              Select your bank and branch, generate a digital token,
              and track your queue without standing in long lines.
            </p>
          </div>
        </div>
      </main>

      <footer className="bank-page-footer">
        © 2026 QueueLess. Smart Banking Queue Management.
      </footer>
    </div>
  );
}

export default SelectBank;
