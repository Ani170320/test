import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationCircle,
  FaSpinner,
  FaRegCalendarAlt,
  FaReceipt,
  FaArrowLeft
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import HomeService from "../services/HomeService";
import "../css/PaymentStatus.css";


const PaymentStatus: React.FC = () => {
  const navigate = useNavigate();
  const { uid, setUser } = useAuth();

  const [planName] = useState(localStorage.getItem("last_plan_name") || "Premium Subscription");
  const [planAmount] = useState(localStorage.getItem("last_plan_amount") || "0");
  const query = new URLSearchParams(useLocation().search);
  const urlReferenceId = query.get("reference_id") || localStorage.getItem("payment_reference");
  const [txnReference] = useState(urlReferenceId || "---");

  const [status, setStatus] = useState("Processing Payment...");
  const [statusType, setStatusType] = useState<"pending" | "success" | "error" | "warning">("pending");

  useEffect(() => {
    if (!txnReference || txnReference === "---") return;

    let isMounted = true;
    let count = 0;
    const MAX_RETRIES = 60; // 60 × 3s = 3 minutes
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const stopPolling = () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    const pollStatus = async () => {
      if (!isMounted) return;

      try {
        const response = await HomeService.getDecentroTxnStatus(txnReference);
        const currentStatus = (response.payment_status || "").toUpperCase();

        if (currentStatus === "SUCCESS") {
          if (isMounted) {
            stopPolling();
            setStatus("Success! Welcome to HiSAVE Premium 🎉");
            setStatusType("success");

            const storedUid = localStorage.getItem("uid");
            if (storedUid) {
              await HomeService.getUser({ uid: storedUid })
                .then(u => { if (u && isMounted) setUser(u); })
                .catch(e => console.error("User refresh failed", e));
            }
          }
          return;
        } else if (currentStatus === "FAILED" || currentStatus === "FAILURE") {
          if (isMounted) {
            stopPolling();
            setStatus("Payment Unsuccessful ❌");
            setStatusType("error");
          }
          return;
        } else if (currentStatus === "EXPIRED") {
          if (isMounted) {
            stopPolling();
            setStatus("Payment Session Expired");
            setStatusType("warning");
          }
          return;
        }
      } catch (error) {
        console.error("Polling error:", error);
      }

      count++;
      if (count >= MAX_RETRIES) {
        if (isMounted) {
          stopPolling();
          setStatus("Still processing. Please check your bank app.");
          setStatusType("warning");
        }
      }
    };

    // When the user returns to this tab from a UPI app, mobile browsers throttle
    // background timers (setInterval may fire as rarely as once/min). Triggering
    // an immediate poll on visibility/focus restores real-time behaviour.
    const handleVisibilityChange = () => {
      if (!document.hidden && intervalId !== null) {
        pollStatus();
      }
    };
    const handleFocus = () => {
      if (intervalId !== null) {
        pollStatus();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    // First check immediately
    pollStatus();

    intervalId = setInterval(pollStatus, 3000);

    return () => {
      isMounted = false;
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, [txnReference, setUser]);

  const renderStatusIcon = () => {
    switch (statusType) {
      case "success":
        return <FaCheckCircle className="status-hero-icon success-icon" />;
      case "error":
        return <FaTimesCircle className="status-hero-icon error-icon" />;
      case "warning":
        return <FaExclamationCircle className="status-hero-icon warning-icon" />;
      case "pending":
      default:
        return <FaSpinner className="status-hero-icon pending-icon-spinner" />;
    }
  };

  const Confetti = () => {
    if (statusType !== "success") return null;
    return (
      <div className="celebration-canvas">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="confetti-particle"
            style={{
              position: 'absolute',
              top: '-10px',
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 8 + 4}px`,
              height: `${Math.random() * 8 + 4}px`,
              backgroundColor: ['#f97316', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444'][Math.floor(Math.random() * 5)],
              borderRadius: Math.random() > 0.5 ? '50%' : '2px',
              animation: `confettiFall ${Math.random() * 3 + 2}s linear forwards`,
              animationDelay: `${Math.random() * 2}s`,
              transform: `rotate(${Math.random() * 360}deg)`
            }}
          />
        ))}
        <style>{`
          @keyframes confettiFall {
            0% { transform: translateY(0) rotate(0deg); opacity: 1; }
            100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
          }
        `}</style>
      </div>
    );
  };

  const today = new Date().toLocaleDateString("en-IN", {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className={`status-page-wrapper ${statusType}`}>
      <div className="status-glass-background"></div>
      <Confetti />

      <div className="status-content">
        <div className="status-brand">
          <img
            src="/assets/hisave_logo.png"
            alt="HiSAVE"
            className="status-nav-logo"
            onClick={() => navigate("/")}
          />
        </div>

        <div className={`status-card-container ${statusType}`}>
          <div className="status-header">
            <div className="status-icon-badge">
              {renderStatusIcon()}
            </div>
            <h1 className="status-main-title">{status}</h1>
            <p className="status-sub-message">
              {statusType === "pending"
                ? "We're verifying your transaction. Please do not refresh."
                : statusType === "success"
                  ? "Congrats! Your subscription is now active. You can start using premium features immediately."
                  : "Something went wrong. If amount was deducted, it will be refunded or please contact support."}
            </p>
          </div>

          <div className="status-divider">
            <div className="divider-line"></div>
            <span className="divider-label">Transaction Summary</span>
            <div className="divider-line"></div>
          </div>

          <div className="status-receipt-card">
            <div className="receipt-row">
              <div className="receipt-item">
                <span className="receipt-label">Plan Purchased</span>
                <span className="receipt-value">{planName}</span>
              </div>
              <div className="receipt-item text-right">
                <span className="receipt-label">Total Amount</span>
                <span className="receipt-value highlight">₹{planAmount}.00</span>
              </div>
            </div>

            <div className="receipt-details-grid">
              <div className="detail-box">
                <FaReceipt className="detail-icon" />
                <div className="detail-info">
                  <span className="detail-label">Reference ID</span>
                  <span className="detail-value">{txnReference}</span>
                </div>
              </div>
              <div className="detail-box">
                <FaRegCalendarAlt className="detail-icon" />
                <div className="detail-info">
                  <span className="detail-label">Date & Time</span>
                  <span className="detail-value">{today}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="status-actions">
            <button
              className="primary-action-btn"
              onClick={() => navigate("/")}
            >
              Go to Dashboard
            </button>

            {statusType !== "success" && (
              <button
                className="secondary-action-btn"
                onClick={() => navigate("/pricing")}
              >
                <FaArrowLeft /> Try Again
              </button>
            )}
          </div>
        </div>

        <footer className="status-footer-minimal">
          <p>© 2026 HiSAVE. All Rights Reserved. Secure Payments via Decentro.</p>
        </footer>
      </div>
    </div>
  );
};

export default PaymentStatus;