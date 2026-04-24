import React, { useEffect } from "react";
import "../css/Privacy.css";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";

const PrivacyPolicy: React.FC = () => {
  let navigate = useNavigate();
  useEffect(() => {
  window.scrollTo(0, 0);
}, []);
  
  return (
    <div className="privacy-layout">
      <div className="privacy-content">
        <div className="back-header" onClick={() => navigate("/")}>
          <button className="back-button">
            <FaArrowLeft />
          </button>
          <h1>Privacy Statement</h1>
        </div>

        <p><strong>Prepared for Public Disclosure</strong></p>
        <p><strong><span className="brand-orange">Hi</span><span className="brand-blue">Save</span> Policy valid from 24th Dec 2023</strong></p>

        <section className="privacy-section">
          <p>
            MWIN FINTECH PRIVATE LIMITED (“We”, “Our”, “HiSAVE” or “Us”) own
            and/or operate the website and mobile application <span className="brand-orange">Hi</span><span className="brand-blue">SAVE</span>.
          </p>

          <p>
            For the purpose of providing the Services, HiSAVE collects and uses
            certain information of users of the website and application.
            This Privacy Policy explains how we collect, use, share and protect
            personal information of visitors and users of our services.
          </p>

          <p>
            Your use of the Services is subject to this Privacy Policy and our
            Terms & Conditions.
          </p>
        </section>


        <section className="privacy-section">
          <h2>1. Definitions</h2>

          <p>
            <strong>Personal Information</strong> shall have the same meaning as
            defined under the Information Technology Rules, 2011 and refers to
            information capable of identifying a natural person.
          </p>

          <p>
            <strong>Sensitive Personal Data</strong> includes passwords,
            financial information, health condition, biometric information,
            location data, medical records and other information as defined
            under applicable laws.
          </p>

          <p>
            <strong>User</strong> refers to individuals or entities who use the
            HiSAVE platform or services.
          </p>

          <p>
            <strong>Services</strong> refer to the HiSAVE mobile application,
            website and communication channels such as SMS, email, WhatsApp,
            phone calls and notifications.
          </p>
        </section>


        <section className="privacy-section">
          <h2>2. Why This Privacy Policy</h2>

          <p>
            This Privacy Policy is published in compliance with:
          </p>

          <ul>
            <li>Section 43A of the Information Technology Act, 2000</li>
            <li>Regulation 4 of the SPI Rules</li>
            <li>Information Technology Intermediary Guidelines</li>
          </ul>

          <p>
            This policy describes the type of information collected from users,
            the purpose of such collection and how that information may be
            disclosed.
          </p>
        </section>


        <section className="privacy-section">
          <h2>3. General</h2>

          <p>
            This Privacy Policy together with the Terms & Conditions forms a
            legally binding agreement between the User and HiSAVE.
          </p>

          <p>
            HiSAVE reserves the right to modify or update this policy from time
            to time. Users are encouraged to review the policy periodically to
            stay informed about updates.
          </p>
        </section>


        <section className="privacy-section">
          <h2>4. Collection and Handling of Personal Information</h2>

          <p>
            HiSAVE ensures privacy and security of personal information. Data
            provided through the application may include:
          </p>

          <ul>
            <li>Email address and phone number</li>
            <li>Username and password</li>
            <li>Demographic information such as age, gender and location</li>
            <li>Usage data related to services and transactions</li>
            <li>Device and browsing information</li>
            <li>Any other information voluntarily shared by users</li>
          </ul>

          <p>
            Payment details are handled by payment gateways or merchants and
            HiSAVE does not store card numbers or CVV details.
          </p>
        </section>


        <section className="privacy-section">
          <h2>5. Privacy Statements</h2>

          <p>
            Information publicly available or accessible through legal means
            will not be considered personal information under this policy.
          </p>

          <p>
            HiSAVE may track user behaviour such as browsing activity, IP
            address, and device details to improve services and user
            experience.
          </p>

          <p>
            Users may receive notifications regarding transactions, rewards,
            updates, newsletters or promotional campaigns.
          </p>
        </section>


        <section className="privacy-section">
          <h2>6. Our Use of Your Information</h2>

          <p>We may use collected information for the following purposes:</p>

          <ul>
            <li>Providing services</li>
            <li>Customer feedback and service improvement</li>
            <li>Marketing and promotional offers</li>
            <li>Research and statistical analysis</li>
            <li>Customer support and troubleshooting</li>
          </ul>
        </section>


        <section className="privacy-section">
          <h2>7. Confidentiality and Security</h2>

          <p>
            HiSAVE uses industry standard security practices to protect user
            data against unauthorized access or misuse.
          </p>

          <p>
            Users are responsible for maintaining the confidentiality of their
            account credentials and passwords.
          </p>
        </section>


        <section className="privacy-section">
          <h2>8. Retention of Personal Data</h2>

          <p>
            Personal information is retained only as long as necessary to
            fulfill the purposes described in this policy or as required by
            applicable law.
          </p>
        </section>


        <section className="privacy-section">
          <h2>9. Your Rights</h2>

          <p>
            Users may request access, correction or deletion of their personal
            data by contacting HiSAVE support.
          </p>
        </section>


        <section className="privacy-section">
          <h2>10. Children’s Privacy</h2>

          <p>
            The platform is not intended for minors. Parents are encouraged to
            supervise children’s online activities.
          </p>
        </section>


        <section className="privacy-section">
          <h2>11. Consent</h2>

          <p>
            By using the HiSAVE platform you consent to this Privacy Policy and
            the Terms & Conditions.
          </p>
        </section>


        <section className="privacy-section">
          <h2>12. Website Visitors</h2>

          <p>
            The website may collect comments, cookies and usage data to improve
            the platform experience.
          </p>
        </section>


        <section className="privacy-section">
          <h2>13. Anti-Spam</h2>

          <p>
            HiSAVE does not support spam and will never sell or rent your
            personal information to third parties.
          </p>
        </section>


        <section className="privacy-section">
          <h2>14. Amendments</h2>

          <p>
            HiSAVE may update this Privacy Policy at any time. Continued use of
            the platform after updates indicates acceptance of the new terms.
          </p>
        </section>


        <section className="privacy-section">
          <h2>15. Governing Law</h2>

          <p>
            This Privacy Policy is governed by the laws of India and disputes
            will fall under the jurisdiction of courts in New Delhi.
          </p>
        </section>


        <section className="privacy-section">
          <h2>16. Privacy Questions</h2>

          <p>
            For questions or concerns regarding this Privacy Policy contact us
            at:
          </p>

          <p><strong>Email:</strong> Hisave@mo-save.com</p>

        </section>

      </div>
    </div>
  );
};

export default PrivacyPolicy;


