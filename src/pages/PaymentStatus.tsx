import React, { useEffect, useState } from "react";

const PaymentStatus: React.FC = () => {

  const [status, setStatus] = useState("Waiting for payment...");

  const checkStatus = async () => {

    const reference_id = localStorage.getItem("payment_reference");

    if (!reference_id) {
      setStatus("No payment reference found");
      return;
    }

    try {

      const response = await fetch(
        `/getDecentroTxnStatus?reference_id=${reference_id}`
      );

      const data = await response.json();

      console.log("Payment API response:", data);

      if (data.payment_status === "SUCCESS") {

        setStatus("Payment Successful 🎉");
        localStorage.removeItem("payment_reference");

      } 
      else if (
        data.payment_status === "FAILED" ||
        data.payment_status === "FAILURE"
      ) {

        setStatus("Payment Failed ❌");

      }
      else if (data.payment_status === "EXPIRED") {

        setStatus("Payment link expired. Please try again.");

      }
      else {

        setStatus("Waiting for payment confirmation...");

      }

    } catch (error) {

      setStatus("Error checking payment status");

    }

  };

  useEffect(() => {

    checkStatus();

    const interval = setInterval(() => {
      checkStatus();
    }, 5000);

    return () => clearInterval(interval);

  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "120px" }}>
      <h1>Payment Status</h1>
      <h2>{status}</h2>
    </div>
  );
};

export default PaymentStatus;