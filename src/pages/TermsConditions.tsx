import "../css/Terms.css";
import { useNavigate } from "react-router-dom";
import React, { useEffect } from "react";
import { FaArrowLeft } from "react-icons/fa";

const TermsConditions: React.FC = () => {
  let navigate = useNavigate();
  useEffect(() => {
  window.scrollTo(0, 0);
}, []);
  return (
    <div className="terms-layout">
      <div className="terms-content">
        <div className="back-header" onClick={() => navigate("/")}>
          <button className="back-button">
            <FaArrowLeft />
          </button>
          <h1>Terms & Conditions</h1>
        </div>

        <p><strong>Valid from 24th Dec 2024</strong></p>

        <section className="terms-section">
          <h2>Introductory Clauses</h2>

          <p>
            These terms and conditions (“User Terms” / “Terms”) apply to your use
            of the Platform. This document is an electronic record in terms of
            Information Technology Act, 2000 and rules thereunder as applicable
            and the provisions pertaining to electronic records in various
            statutes as amended by the Information Technology Act, 2000.
          </p>

          <p>
            By agreeing to use the Platform and the Services, you are consenting
            to be bound by these User Terms. PLEASE ENSURE THAT YOU READ AND
            UNDERSTAND ALL THESE USER TERMS BEFORE YOU USE THE PLATFORM AND THE
            SERVICES.
          </p>

          <p>
            If you do not accept any of the User Terms, then please do not avail
            any of the services being provided therein. Your agreement to these
            User Terms shall operate as a binding agreement between you and the
            Company in respect of the use of the Platform and the Services.
          </p>

          <p>
            Your acceptance of the User Terms shall be deemed to include your
            acceptance of the Privacy Statement available at Privacy Policy.
          </p>
        </section>

        <section className="terms-section">
          <h2>1. Definitions</h2>

          <p><strong>1.1</strong> “Agreement” means these Terms and Conditions and the Privacy Statement.</p>

          <p><strong>1.2</strong> “Applicable Law(s)” means all applicable statutes, laws, ordinances,
          regulations, guidelines and directives issued by any authority or court in India.</p>

          <p><strong>1.3</strong> “Application” means the mobile application “<span className="brand-orange">Hi</span><span className="brand-blue">SAVE</span>”.</p>

          <p><strong>1.4</strong> “Company” means Mwin Fintech Private Limited.</p>

          <p><strong>1.5</strong> “Force Majeure Event” means events beyond the reasonable control of the Company.</p>

          <p><strong>1.6</strong> “Privacy Statement” means the privacy policy available on the Platform.</p>

          <p><strong>1.7</strong> “Platform” means the mobile application, website or online system
          operated by the Company.</p>

          <p><strong>1.8</strong> “Services” means services offered through the Platform.</p>

          <p><strong>1.9</strong> “Website” means about.gohisave.com.</p>

          <p><strong>1.10</strong> “User Terms / Terms” means these Terms and Conditions.</p>

          <p><strong>1.11</strong> “User” means any person using the Platform.</p>
        </section>

        <section className="terms-section">
          <h2>2. Eligibility, Account and Registration</h2>

          <p>
            You are solely responsible for all activities that occur under your
            account including transactions made using such account.
          </p>

          <p>
            You confirm that you are above 18 years of age and legally capable
            of entering into a binding contract under the Indian Contract Act,
            1872.
          </p>

          <p>
            The information you provide must be true, accurate and complete.
            The Company may suspend or terminate access if any information is
            found incorrect or misleading.
          </p>

          <p>
            You are responsible for maintaining confidentiality of your login
            credentials, passwords, OTPs and other access details.
          </p>
        </section>

        <section className="terms-section">
          <h2>3. Access to the Platform</h2>

          <p>
            The Company will make reasonable efforts to ensure uninterrupted
            access to the Platform. However, the Platform may be suspended,
            withdrawn or modified without notice.
          </p>

          <p>
            The Company shall not be liable if the Platform or Services become
            unavailable for any reason.
          </p>
        </section>

        <section className="terms-section">
          <h2>4. Scope of Services and Limitations</h2>

          <p>
            The Services are available for use within India only. The Platform
            acts as a technology platform to facilitate users in accessing
            offers and services.
          </p>

          <p>
            The Company reserves the right to modify the User Terms and policies
            at any time at its sole discretion.
          </p>

          <p>
            Users may receive notifications, reminders, promotional updates and
            communication through SMS, WhatsApp, email or calls.
          </p>
        </section>

        <section className="terms-section">
          <h2>5. Specific Terms Relating to the Services</h2>

          <h3>5.1 Products and Services</h3>

          <p>
            Currently the Platform displays the best available prices and
            discounts for products. In the future, users may be able to place
            orders directly through the Platform based on availability.
          </p>

          <h3>5.2 Pricing</h3>

          <p>
            The Company attempts to ensure pricing accuracy. However errors may
            occur due to technical issues or incorrect information from
            suppliers. The Company reserves the right to cancel orders if
            pricing errors occur.
          </p>

          <h3>5.3 Payment Terms</h3>

          <p>
            Users may make payments using debit cards, credit cards, UPI,
            wallets, online banking or other supported payment methods.
          </p>

          <h3>5.4 Damaged or Defective Goods</h3>

          <p>
            The Platform does not take responsibility for the quality of goods
            or services as transactions occur between the seller and the user.
          </p>

          <h3>5.5 Delivery</h3>

          <p>
            Delivery responsibilities lie between the seller or third party and
            the user. The Platform is not responsible for delivery issues.
          </p>
        </section>

      </div>
    </div>
  );
};

export default TermsConditions;


