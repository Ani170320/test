import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaCheckCircle } from "react-icons/fa";
import "../css/FeedbackPage.css";

const FEEDBACK_EMAIL = "Sandeep@mo-save.com";

type CheckboxGroupProps = {
  options: string[];
  selected: string[];
  onChange: (val: string) => void;
  max?: number;
};

const CheckboxGroup: React.FC<CheckboxGroupProps> = ({ options, selected, onChange, max }) => (
  <div className="fb-checkbox-group">
    {options.map((opt) => {
      const isChecked = selected.includes(opt);
      const isDisabled = !isChecked && !!max && selected.length >= max;
      return (
        <label key={opt} className={`fb-checkbox-label ${isChecked ? "checked" : ""} ${isDisabled ? "disabled" : ""}`}>
          <input
            type="checkbox"
            checked={isChecked}
            disabled={isDisabled}
            onChange={() => !isDisabled && onChange(opt)}
          />
          <span className="fb-custom-check">{isChecked && "✓"}</span>
          {opt}
        </label>
      );
    })}
  </div>
);

type RadioGroupProps = {
  options: string[];
  selected: string;
  onChange: (val: string) => void;
};

const RadioGroup: React.FC<RadioGroupProps> = ({ options, selected, onChange }) => (
  <div className="fb-checkbox-group">
    {options.map((opt) => (
      <label key={opt} className={`fb-checkbox-label ${selected === opt ? "checked" : ""}`}>
        <input type="radio" checked={selected === opt} onChange={() => onChange(opt)} />
        <span className="fb-custom-check">{selected === opt && "✓"}</span>
        {opt}
      </label>
    ))}
  </div>
);

const FeedbackPage: React.FC = () => {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const [form, setForm] = useState({
    fullName: "",
    mobile: "",
    email: "",
    cards: [] as string[],
    cardType: [] as string[],
    usedOffers: "",
    delight: "",
    categories: [] as string[],
    otherCategoryText: "",
    bestNetwork: "",
    wantVouchers: "",
    voucherBrands: "",
    improvements: [] as string[],
    doBetter: "",
    offerStory: "",
    contactMe: "",
  });

  const toggle = (field: keyof typeof form, val: string) => {
    const current = form[field] as string[];
    setForm((prev) => ({
      ...prev,
      [field]: current.includes(val) ? current.filter((v) => v !== val) : [...current, val],
    }));
  };

  const set = (field: keyof typeof form, val: string) => {
    setForm((prev) => ({ ...prev, [field]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const body = `
HiSAVE Customer Delight & Feedback Form
========================================

BASIC DETAILS
Full Name: ${form.fullName}
Mobile Number: ${form.mobile}
Email ID: ${form.email || "Not provided"}

CARD DETAILS
Cards used: ${form.cards.join(", ") || "Not answered"}
Card Type: ${form.cardType.join(", ") || "Not answered"}

EXPERIENCE FEEDBACK
Used offers recently: ${form.usedOffers || "Not answered"}
Delight level: ${form.delight || "Not answered"}
Top categories: ${form.categories.filter(c => c !== "Other").join(", ")}${form.categories.includes("Other") && form.otherCategoryText ? ', Other: ' + form.otherCategoryText : form.categories.includes("Other") ? ", Other" : ""} ${!form.categories.length ? "Not answered" : ""}
Best network: ${form.bestNetwork || "Not answered"}

UPCOMING PRODUCT – GIFT VOUCHERS
Would like Gift Vouchers: ${form.wantVouchers || "Not answered"}
Preferred Voucher Brands: ${form.voucherBrands || "Not provided"}

HISAVE IMPROVEMENT
Would like: ${form.improvements.join(", ") || "Not answered"}
Can do better: ${form.doBetter || "Not provided"}
Recent offer story: ${form.offerStory || "Not provided"}
Contact me with tips: ${form.contactMe || "Not answered"}
    `.trim();

    const subject = encodeURIComponent("HiSAVE Customer Delight & Feedback Form");
    const bodyEncoded = encodeURIComponent(body);
    
    // Use window.open with _blank to reliably trigger the mail client
    window.open(`mailto:${FEEDBACK_EMAIL}?subject=${subject}&body=${bodyEncoded}`, "_blank");
    
    // Delay the success screen slightly to ensure the mailto action completes
    setTimeout(() => {
      setSubmitted(true);
    }, 300);
  };

  if (submitted) {
    return (
      <div className="fb-layout">
        <div className="fb-success-card">
          <FaCheckCircle className="fb-success-icon" />
          <h2>Thank you for your feedback!</h2>
          <p>Your inputs help HiSAVE create better savings, smarter offers, and more delightful experiences.</p>
          <button className="fb-submit-btn" onClick={() => navigate("/")}>Back to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fb-layout">
      <div className="fb-content">

        {/* Back header */}
        <div className="back-header" onClick={() => navigate("/")}>
          <button className="back-button"><FaArrowLeft /></button>
          <h1 className="fb-page-title">HiSAVE Customer Delight &amp; Feedback Form</h1>
        </div>

        {/* Intro */}
        <div className="fb-intro-card">
          <h2 className="fb-hero-question">How delighted are you with offers on your Debit / Credit Cards?</h2>
          <p className="fb-intro-text">
            HiSAVE brings curated offers across Visa, Mastercard &amp; RuPay cards. We'd love to hear your experience and learn how we can serve you better.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="fb-form">

          {/* ── Section 1: Basic Details ── */}
          <div className="fb-section">
            <h3 className="fb-section-title">Basic Details</h3>

            <div className="fb-field">
              <label className="fb-label">1. Full Name <span className="fb-required">*</span></label>
              <input className="fb-input" type="text" placeholder="Enter your full name" required
                value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />
            </div>

            <div className="fb-field">
              <label className="fb-label">2. Mobile Number <span className="fb-required">*</span></label>
              <input className="fb-input" type="tel" placeholder="+91 XXXXX XXXXX" required
                value={form.mobile} onChange={(e) => set("mobile", e.target.value)} />
            </div>

            <div className="fb-field">
              <label className="fb-label">3. Email ID <span className="fb-optional"></span></label>
              <input className="fb-input" type="email" placeholder="your@email.com"
                value={form.email} onChange={(e) => set("email", e.target.value)} />
            </div>
          </div>

          {/* ── Section 2: Card Details ── */}
          <div className="fb-section">
            <h3 className="fb-section-title">Card Details</h3>

            <div className="fb-field">
              <label className="fb-label">4. Which cards do you actively use? <span className="fb-hint">(Select all that apply)</span></label>
              <CheckboxGroup
                options={["Visa", "Mastercard", "RuPay", "Amex"]}
                selected={form.cards}
                onChange={(v) => toggle("cards", v)}
              />
            </div>

            <div className="fb-field">
              <label className="fb-label">5. Card Type <span className="fb-hint">(Select all that apply)</span></label>
              <CheckboxGroup
                options={["Credit Card", "Debit Card"]}
                selected={form.cardType}
                onChange={(v) => toggle("cardType", v)}
              />
            </div>
          </div>

          {/* ── Section 3: Experience Feedback ── */}
          <div className="fb-section">
            <h3 className="fb-section-title">Experience Feedback</h3>

            <div className="fb-field">
              <label className="fb-label">6. Have you used offers / discounts on your cards recently?</label>
              <RadioGroup
                options={["Yes", "No"]}
                selected={form.usedOffers}
                onChange={(v) => set("usedOffers", v)}
              />
            </div>

            <div className="fb-field">
              <label className="fb-label">7. How delighted were you with the offers received?</label>
              <RadioGroup
                options={["Very Delighted", "Satisfied", "Average", "Disappointed"]}
                selected={form.delight}
                onChange={(v) => set("delight", v)}
              />
            </div>

            <div className="fb-field">
              <label className="fb-label">8. Which categories matter most to you? <span className="fb-hint">(Select top 3)</span></label>
              <CheckboxGroup
                options={["Flights", "Hotels", "Shopping", "Dining", "Fuel", "Grocery", "Movie / Entertainment", "Lounge Access", "EMI / Finance", "Other"]}
                selected={form.categories}
                onChange={(v) => {
                  toggle("categories", v);
                  if (v === "Other" && form.categories.includes("Other")) {
                    setForm((prev) => ({ ...prev, otherCategoryText: "" }));
                  }
                }}
                max={3}
              />
              {form.categories.includes("Other") && (
                <div className="fb-other-input-wrapper">
                  <input
                    className="fb-input fb-other-input"
                    type="text"
                    placeholder="Please specify your category..."
                    value={form.otherCategoryText}
                    onChange={(e) => setForm((prev) => ({ ...prev, otherCategoryText: e.target.value }))}
                    autoFocus
                  />
                </div>
              )}
            </div>

            <div className="fb-field">
              <label className="fb-label">9. Which network gave you the best recent experience?</label>
              <RadioGroup
                options={["Visa", "Mastercard", "RuPay", "Not Sure"]}
                selected={form.bestNetwork}
                onChange={(v) => set("bestNetwork", v)}
              />
            </div>
          </div>

          {/* ── Section 4: Gift Vouchers ── */}
          <div className="fb-section">
            <h3 className="fb-section-title">Upcoming Product – Gift Vouchers</h3>

            <div className="fb-field">
              <label className="fb-label">10. Would you like Gift Vouchers on the HiSAVE platform?</label>
              <RadioGroup
                options={["Yes", "No"]}
                selected={form.wantVouchers}
                onChange={(v) => set("wantVouchers", v)}
              />
            </div>

            <div className="fb-field">
              <label className="fb-label">11. Which brands would you like Gift Vouchers for?</label>
              <p className="fb-hint-text">e.g. Amazon, Flipkart, Myntra, Swiggy, Zomato, Reliance, Lifestyle, Croma, Airlines, Hotels etc.</p>
              <textarea className="fb-textarea" rows={3} placeholder="Enter brand names..."
                value={form.voucherBrands} onChange={(e) => set("voucherBrands", e.target.value)} />
            </div>
          </div>

          {/* ── Section 5: HiSAVE Improvement ── */}
          <div className="fb-section">
            <h3 className="fb-section-title">HiSAVE Improvement Section</h3>

            <div className="fb-field">
              <label className="fb-label">12. What more would you like from HiSAVE?</label>
              <CheckboxGroup
                options={["Better card offer alerts", "Cheapest flight recommendations", "Reward points maximizer", "Lounge access checker", "Cashback tracker", "Gift voucher savings", "Personalised deals"]}
                selected={form.improvements}
                onChange={(v) => toggle("improvements", v)}
              />
            </div>

            <div className="fb-field">
              <label className="fb-label">13. What can HiSAVE do better for you?</label>
              <textarea className="fb-textarea" rows={3} placeholder="Share your thoughts..."
                value={form.doBetter} onChange={(e) => set("doBetter", e.target.value)} />
            </div>

            <div className="fb-field">
              <label className="fb-label">14. Share your recent card offer experience / story</label>
              <textarea className="fb-textarea" rows={4} placeholder="Tell us about a great (or not so great) offer experience..."
                value={form.offerStory} onChange={(e) => set("offerStory", e.target.value)} />
            </div>

            <div className="fb-field">
              <label className="fb-label">15. Would you like HiSAVE to contact you with smarter savings tips?</label>
              <RadioGroup
                options={["Yes", "No"]}
                selected={form.contactMe}
                onChange={(v) => set("contactMe", v)}
              />
            </div>
          </div>

          {/* ── Closing ── */}
          <div className="fb-closing">
            <p>Thank you for your feedback. Your inputs help HiSAVE create better savings, smarter offers, and more delightful experiences.</p>
          </div>

          <button type="submit" className="fb-submit-btn">
            Submit Feedback →
          </button>
        </form>
      </div>
    </div>
  );
};

export default FeedbackPage;
