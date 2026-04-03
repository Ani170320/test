import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  const [txnReference] = useState(localStorage.getItem("payment_reference") || "---");
  
  const [status, setStatus] = useState("Verifying Payment...");
  const [statusType, setStatusType] = useState<"pending" | "success" | "error" | "warning">("pending");

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    let isMounted = true;

    const checkStatus = async () => {
      const reference_id = localStorage.getItem("payment_reference");

      if (!reference_id) {
        if (isMounted) {
          setStatus("Payment session not found");
          setStatusType("warning");
        }
        return true; // Stop polling
      }

      try {
        const data = await HomeService.getDecentroTxnStatus(reference_id);
        console.log("Payment status poll result:", data);

        if (data.payment_status === "SUCCESS") {
          if (isMounted) {
            setStatus("Success! Welcome to HiSave Premium 🎉");
            setStatusType("success");
            
            // Refresh user context to update credits/plan globally
            if (uid) {
              HomeService.getUser({ uid })
                .then(updatedUser => {
                  if (updatedUser && isMounted) setUser(updatedUser);
                })
                .catch(err => console.error("Failed to refresh user data", err));
            }
          }
          return true; // Stop polling
        } else if (data.payment_status === "FAILED" || data.payment_status === "FAILURE") {
          if (isMounted) {
            setStatus("Payment Unsuccessful ❌");
            setStatusType("error");
          }
          return true; // Stop polling
        } else if (data.payment_status === "EXPIRED") {
          if (isMounted) {
            setStatus("Payment Session Expired");
            setStatusType("warning");
          }
          return true; // Stop polling
        } else {
          // Still pending
          return false; // Keep polling
        }
      } catch (error) {
        console.error("Error checking status:", error);
        return false; 
      }
    };

    const startPolling = async () => {
      const finished = await checkStatus();
      if (!finished && isMounted) {
        interval = setInterval(async () => {
          const done = await checkStatus();
          if (done && interval) clearInterval(interval);
        }, 4000);
      }
    };

    startPolling();

    return () => {
      isMounted = false;
      if (interval) clearInterval(interval);
    };
  }, [uid, setUser]);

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

  const getStatusClass = () => {
    return `status-card-container ${statusType}`;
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
      
      <div className="status-content">
        <div className="status-brand">
          <img 
            src="/assets/hisave_logo.png" 
            alt="HiSave" 
            className="status-nav-logo" 
            onClick={() => navigate("/")}
          />
        </div>

        <div className={getStatusClass()}>
          <div className="status-header">
            <div className="status-icon-badge">
              {renderStatusIcon()}
            </div>
            <h1 className="status-main-title">{status}</h1>
            <p className="status-sub-message">
              {statusType === "pending" 
                ? "We're verifying your transaction. Please do not refresh." 
                : statusType === "success" 
                ? "Your subscription is now active. You can start using premium features immediately."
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
          <p>© 2026 HiSave. All Rights Reserved. Secure Payments via Decentro.</p>
        </footer>
      </div>
    </div>
  );
};

export default PaymentStatus;