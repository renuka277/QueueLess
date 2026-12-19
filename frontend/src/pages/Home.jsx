
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="hero">
        <div className="hero-content">
          <span className="hero-tag">SMART BANKING QUEUE MANAGEMENT</span>
          <h1>Skip the Wait.<br /><span>Bank Smarter.</span></h1>
          <p>
            Generate digital tokens, track your queue position,
            and manage banking visits without standing in long queues.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="primary-btn">Get Started</Link>
            <Link to="/customer/login" className="secondary-btn">
              Customer Login
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
