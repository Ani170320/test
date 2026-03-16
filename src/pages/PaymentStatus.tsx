import React, { useEffect, useState } from "react";

const PaymentStatus: React.FC = () => {

  const [status, setStatus] = useState("Checking payment status...");

  useEffect(() => {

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

        if (data.payment_status === "SUCCESS") {
          setStatus("Payment Successful 🎉");
        } else if (data.payment_status === "FAILURE") {
          setStatus("Payment Failed ❌");
        } else {
          setStatus("Payment Processing...");
        }

      } catch (error) {
        setStatus("Error checking payment status");
      }

    };

    checkStatus();

  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "120px" }}>
      <h1>Payment Status</h1>
      <h2>{status}</h2>
    </div>
  );
};

export default PaymentStatus;