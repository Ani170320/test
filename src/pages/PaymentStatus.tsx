import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaCheckCircle, FaTimesCircle, FaExclamationCircle } from "react-icons/fa";
import { ColorRing } from "react-loader-spinner";
import { useAuth } from "../context/AuthContext";
import HomeService from "../services/HomeService";
import "../css/PaymentStatus.css";

const PaymentStatus: React.FC = () => {
  const navigate = useNavigate();
  const { uid, setUser } = useAuth();
  const [status, setStatus] = useState("Waiting for payment...");
  const [statusType, setStatusType] = useState<"pending" | "success" | "error" | "warning">("pending");

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    let isMounted = true;

    const checkStatus = async () => {
      const reference_id = localStorage.getItem("payment_reference");

      if (!reference_id) {
        if (isMounted) {
          setStatus("No payment reference found");
          setStatusType("warning");
        }
        return true; // Stop polling
      }

      try {
        const response = await fetch(`/getDecentroTxnStatus?reference_id=${reference_id}`);
        const data = await response.json();

        console.log("Payment API response:", data);

        if (data.payment_status === "SUCCESS") {
          if (isMounted) {
            setStatus("Payment Successful 🎉");
            setStatusType("success");
            localStorage.removeItem("payment_reference");
            
            // Refresh user context immediately so the Active Plan and Credits update globally
            if (uid) {
              HomeService.getUser({ uid })
                .then(updatedUser => {
                  if (updatedUser) setUser(updatedUser);
                })
                .catch(err => console.error("Failed to refresh user data", err));
            }
          }
          return true; // Stop polling
        } else if (data.payment_status === "FAILED" || data.payment_status === "FAILURE") {
          if (isMounted) {
            setStatus("Payment Failed ❌");
            setStatusType("error");
          }
          return true; // Stop polling
        } else if (data.payment_status === "EXPIRED") {
          if (isMounted) {
            setStatus("Payment link expired. Please try again.");
            setStatusType("warning");
          }
          return true; // Stop polling
        } else {
          if (isMounted) {
            setStatus("Waiting for payment confirmation...");
            setStatusType("pending");
          }
          return false; // Keep polling
        }
      } catch (error) {
        if (isMounted) {
          setStatus("Error checking payment status");
          setStatusType("error");
        }
        return true; // Stop polling
      }
    };

    const runLoop = async () => {
      const isFinished = await checkStatus();
      if (!isFinished && isMounted) {
        interval = setInterval(async () => {
          const finished = await checkStatus();
          if (finished && interval) {
            clearInterval(interval);
          }
        }, 5000);
      }
    };

    runLoop();

    return () => {
      isMounted = false;
      if (interval) clearInterval(interval);
    };
  }, []);

  const renderIcon = () => {
    switch (statusType) {
      case "success":
        return <FaCheckCircle className="status-icon success" />;
      case "error":
        return <FaTimesCircle className="status-icon error" />;
      case "warning":
        return <FaExclamationCircle className="status-icon warning" />;
      case "pending":
      default:
        return (
          <div className="status-spinner">
            <ColorRing
              visible={true}
              height="80"
              width="80"
              ariaLabel="color-ring-loading"
              wrapperStyle={{}}
              wrapperClass="color-ring-wrapper"
              colors={['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe']}
            />
          </div>
        );
    }
  };

  const getSubMessage = () => {
    switch (statusType) {
      case "success":
        return "Thank you! Your payment has been successfully processed and your premium subscription is now active.";
      case "error":
        return "Unfortunately, there was an issue processing your payment. Please ensure your payment method is active and try again.";
      case "warning":
        return "The payment session couldn't be found or has expired. You may need to restart the checkout process.";
      case "pending":
      default:
        return "We're verifying your transaction with the provider. Please do not close or refresh this page.";
    }
  };

  return (
    <div className="status-page-container">
      <div className="status-card">
        <img 
          src="/assets/hisave_logo.png" 
          alt="HiSave" 
          className="status-logo" 
          onClick={() => navigate("/")}
        />
        
        <div className="status-icon-container">
          {renderIcon()}
        </div>

        <h1 className="status-title">{status}</h1>
        <p className="status-message">{getSubMessage()}</p>

        {statusType !== "pending" && (
          <button className="status-btn" onClick={() => navigate("/")}>
            Return to Dashboard
          </button>
        )}
      </div>
    </div>
  );
};

export default PaymentStatus;