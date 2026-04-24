import React, { useEffect } from "react";
import "../css/Aboutus.css";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";

const AboutUs: React.FC = () => {
  const navigate = useNavigate();
   useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="about-layout">
      <div className="about-card">
        <div className="back-header" onClick={() => navigate("/")}>
          <button className="back-button">
            <FaArrowLeft />
          </button>
          <h1 style={{ margin: 0 }}>About <span className="brand-orange">Hi</span><span className="brand-blue">SAVE</span></h1>
        </div>


        <section className="fade-section">
          <h2>Why <span className="brand-orange">Hi</span><span className="brand-blue">SAVE</span>?</h2>
          <p>
            HiSAVE offers a patented and licensed customer engagement platform
            that acts as a universal solution for discovering offers and
            discounts across multiple payment methods in India.
          </p>

          <p>
            In a rapidly evolving digital payments ecosystem where 92% of
            customers use multiple payment options and many bank accounts remain
            dormant, HiSAVE bridges the gap between customers and available
            savings opportunities.
          </p>

          <p>
            Our recommendation engine analyzes spending behavior and provides
            personalized savings suggestions along with real-time rankings of the
            best available offers.
          </p>

          <p>
            HiSAVE is backed by investors including the Government of India and
            institutional partners such as SINE, along with ecosystem
            collaborations with ONDC, RuPay, MasterCard, banks, and fintech
            platforms.
          </p>
        </section>

        <section className="fade-section">
          <h2>Discover the Benefits</h2>
          <p>
            HiSAVE helps users maximize savings across all payment methods using
            intelligent offer discovery and personalization.
          </p>

          <ol>
            <li>Create your HiSAVE account and link your payment options.</li>
            <li>
              Our recommendation engine analyzes your spending habits and
              identifies available offers.
            </li>
            <li>
              Receive personalized offers directly on your device to use during
              checkout.
            </li>
            <li>
              The more you use HiSAVE, the smarter our system becomes in tailoring
              offers to your preferences.
            </li>
          </ol>
        </section>

        <section className="fade-section">
          <h2>Exclusive Discounts</h2>
          <p>
            Access exclusive deals and discounts customized to your spending
            habits and payment preferences.
          </p>
        </section>

        <section className="fade-section">
          <h2>More Savings</h2>
          <p>
            Save more across different payment options with real-time
            personalized offers and discounts.
          </p>
        </section>

        <section className="fade-section">
          <h2><span className="brand-orange">Hi</span><span className="brand-blue">SAVE</span> Patented Tech Stack</h2>

          <h3>A Proactive Approach</h3>
          <p>
            HiSAVE focuses on reactivating dormant accounts through precise
            customer engagement. Our platform integrates APIs with global
            merchants and coupon-loyalty engines to provide a single trusted
            source for offers and discounts.
          </p>

          <h3>Our Competitive Edge</h3>
          <p>
            The platform integrates live offers and savings directly into the
            checkout process by aggregating discounts from networks such as
            MasterCard, RuPay, and other partners.
          </p>

          <h3>Future-Proof Solutions</h3>
          <p>
            HiSAVE provides omnichannel solutions for both online and in-store
            experiences, helping merchants improve conversion rates and customer
            engagement.
          </p>
        </section>

        <section className="fade-section">
          <h2>B2C App and B2B2C Platform</h2>
          <p>
            HiSAVE operates as both a consumer savings application and a
            business engagement platform that enables merchants to promote
            personalized offers and analyze customer buying behavior.
          </p>
        </section>

        <section className="fade-section">
          <h2>Frequently Asked Questions</h2>

          <h3>What is <span className="brand-orange">Hi</span><span className="brand-blue">SAVE</span> for Business?</h3>
          <p>
            HiSAVE for Business enables MSMEs and retailers to create digital
            storefronts and publish real-time offers visible to both nearby and
            online customers.
          </p>

          <h3>Who can use <span className="brand-orange">Hi</span><span className="brand-blue">SAVE</span> for Business?</h3>
          <p>
            Any online or offline business including retailers and MSMEs can
            register on the platform.
          </p>

          <h3>How does <span className="brand-orange">Hi</span><span className="brand-blue">SAVE</span> help increase sales?</h3>
          <p>
            Businesses attract new customers through real-time offer discovery,
            reward programs, and personalized promotions.
          </p>

          <h3>How can I register?</h3>
          <p>
            Download the HiSAVE app, register your business, create your digital
            storefront, and start publishing offers.
          </p>
        </section>

      </div>
    </div>
  );
};

export default AboutUs;


