import React from "react";
import { useNavigate } from "react-router-dom";
import "../css/PricingPage.css";

const PricingPage: React.FC = () => {

const navigate = useNavigate();

const plans = [
{
name: "Monthly Plan (Starter)",
price: "₹129",
duration: "per month",
features: [
"15 AI powered card offer checks per month",
"Zero commitment or lock-in period",
"Immediate return on your first purchase"
],
description:
"At just ₹129 per month, it is the perfect risk-free way to test the waters.",
best: false
},
{
name: "Quarterly Plan (Standard)",
price: "₹299",
duration: "per quarter",
features: [
"45 AI powered card offer checks per quarter",
"Reduced cost per AI check",
"Over 20% savings vs monthly"
],
description:
"At just ₹99 per month equivalent, it offers consistent value for regular shoppers.",
best: false
},
{
name: "Annual Plan (Premium)",
price: "₹599",
duration: "per year",
features: [
"180 AI powered card offer checks per year",
"Lowest cost per check",
"Nearly 60% savings vs monthly"
],
description:
"At just ₹49 per month equivalent, it offers the maximum value.",
best: true
}
];

return ( <div className="pricing-container">

  {/* Back Button */}
  <button
    className="back-button"
    onClick={() => navigate(-1)}
  >
    ← Back
  </button>

  {/* Header */}
  <h1 className="pricing-title">HiSAVE Premium</h1>
  <p className="pricing-subtitle">AI Powered Smart Savings</p>

  {/* Description */}
  <div className="pricing-description">


    <p className="pricing-text">
      HiSAVE AI scans thousands of deals and instantly tells you:
    </p>

    <p className="pricing-footer-text">
      Make smarter spending decisions every time you shop.
    </p>

  </div>

  {/* Pricing Cards */}
  <div className="pricing-grid">

    {plans.map((plan, index) => (
      <div
        key={index}
        className={`pricing-card ${plan.best ? "best-plan" : ""}`}
      >

        {plan.best && (
          <div className="best-badge">Best Value</div>
        )}

        <div className="card-header">
          <h2 className="plan-name">{plan.name}</h2>
          <div className="plan-price">{plan.price}</div>
          <div className="plan-duration">{plan.duration}</div>
        </div>

        <div className="card-features">

          <ul className="feature-points">
            {plan.features.map((feature, i) => (
              <li key={i}>✔ {feature}</li>
            ))}
          </ul>

          <p className="plan-desc">{plan.description}</p>

        </div>

        <button className="plan-btn">
          Choose Plan
        </button>

      </div>
    ))}

  </div>

</div>


);
};

export default PricingPage;
