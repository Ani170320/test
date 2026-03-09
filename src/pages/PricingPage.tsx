import React, {useEffect,useState} from "react";
import { useNavigate } from "react-router-dom";
import "../css/PricingPage.css";
import logo from "../ai/assets/icons/Hisave logo.png";


const PricingPage: React.FC = () => {
  const navigate = useNavigate();
  let [plans, setPlans] = useState<any[]>([]);
  const handleSelectPlan = (plan: string) => {
    navigate("/checkout", { state: { selectedPlan: plan } });
    useEffect(()=>{
      fetch("http://localhost:5000/getSubscriptionPlans")
      .then((res)=>res.json())
      .then((data)=>setPlans(data))
    });
  };

  return (
    <div className="pricing-container">

      {/*  Fixed Back Button */}
      <button className="back-button-fixed" onClick={() => navigate(-1)}>
        ← Back
      </button>

      {/* Logo */}
      <div className="logo-container">
        <img src={logo} alt="HiSAVE Logo" className="pricing-logo" />
      </div>

      {/* Hero */}
      <div className="pricing-hero animate-fade">
        <h1>Unlock Smart Savings with HiSAVE AI</h1>
        <p>
          Get personalized card-based offers, AI-powered insights,
          and premium savings tailored for you.
        </p>
      </div>

      {/* Cards */}
      <div className="pricing-cards">

        <div className="pricing-card glass animate-up">
          <h2>Monthly</h2>
          <div className="price">₹99</div>
          <span className="duration">per month</span>

          <ul>
            <li>15 Offer Unlocks</li>
            <li>40 AI Smart Searches</li>
            <li>Ad-Free Experience</li>
            <li>Priority Support</li>
          </ul>

          <button onClick={() => handleSelectPlan("monthly")}>
            Choose Plan
          </button>
        </div>

        <div className="pricing-card glass animate-up delay-1">
          <h2>Quarterly</h2>
          <div className="price">₹249</div>
          <span className="duration">3 months</span>

          <div className="savings-badge">Save 16%</div>

          <ul>
            <li>45 Offer Unlocks</li>
            <li>120 AI Smart Searches</li>
            <li>Ad-Free Experience</li>
            <li>Priority Support</li>
          </ul>

          <button onClick={() => handleSelectPlan("quarterly")}>
            Choose Plan
          </button>
        </div>

        <div className="pricing-card glass highlight animate-up delay-2">
          <div className="badge">Best Value</div>
          <h2>Annual</h2>
          <div className="price">₹499</div>
          <span className="duration">per year</span>

          <div className="savings-badge big">Save 58%</div>

          <ul>
            <li>180 Offer Unlocks</li>
            <li>480 AI Smart Searches</li>
            <li>Full Premium Experience</li>
            <li>Lowest Effective Cost</li>
          </ul>

          <button onClick={() => handleSelectPlan("annual")}>
            Upgrade Now
          </button> 
        </div>

      </div>

      <div className="pricing-footer">
        <p>Secure payments • Cancel anytime • Instant activation</p>
      </div>

    </div>
  );
};

export default PricingPage;