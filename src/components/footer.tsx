// src/components/footer.tsx
import { Link } from "react-router-dom";
import '../css/footer.css';

const Footer = () => {
  return (
    <footer className="footer-wrapper">
        <div className="footer-container lap-mob-footer">
            
            {/* Left Column */}
            <div className="footer-col">
                <div className='footer-logo'>
                    <img src="/assets/hisave_logo.png" alt="HiSAVE Logo" />
                </div>

                <div className='lap-view mt-2'>
                    <div className='d-flex align-items-center gap-4 mb-4'>
                        <p className="footer-text fw-medium">Download the app</p>
                    </div>

                    <div className="app-store-group">
                        <a href="https://play.google.com/store/apps/details?id=com.hisave.hisaveapp&pcampaignid=web_share&pli=1" target="_blank" rel="noopener noreferrer">
                            <img src="/assets/playstore.png" alt="Google Play" className="app-img" />
                        </a>
                        <a href="https://apps.apple.com/in/app/hisave/id6448925267" target="_blank" rel="noopener noreferrer">
                            <img src="/assets/appstore.png" alt="App Store" className="app-img" />
                        </a>
                    </div>
                </div>

                <div className='mob-view mt-2'>
                    <div className="app-store-group mb-4">
                        <a href="https://play.google.com/store/apps/details?id=com.hisave.hisaveapp&pcampaignid=web_share&pli=1" target="_blank" rel="noopener noreferrer">
                            <img src="/assets/playstore.png" alt="Google Play" className="app-img" />
                        </a>
                        <a href="https://apps.apple.com/in/app/hisave/id6448925267" target="_blank" rel="noopener noreferrer">
                            <img src="/assets/appstore.png" alt="App Store" className="app-img" />
                        </a>
                    </div>

                    <div className='d-flex flex-column align-items-center mb-3 mt-4'>
                        <p className="footer-text fw-medium">Download the app</p>
                    </div>
                </div>

                <div className="mt-4">
                    <p className="footer-text mb-2 fw-medium">Follow us on</p>
                    <div className="social-icons">
                        <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                            <img src="/assets/facebook.png" alt="Facebook" />
                        </a>
                        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                            <img src="/assets/insta.png" alt="Instagram" />
                        </a>
                    </div>
                </div>
            </div>

            {/* Middle Column */}
            <div className="footer-col">
                <h3 className="footer-headtext">Contact Address</h3>
                
                <p className="footer-text">
                    MWIN FINTECH PRIVATE LIMITED SOCIETY FOR INNOVATION & ENTREPRENEURSHIP,<br />
                    SINE, IIT BOMBAY, INDIA
                </p>

                <p className="footer-text">
                    L25, Ridgewood Estate, DLF 4,<br />
                    Near Galleria Market, Gurgaon 122009, India
                </p>
                <div className="mt-4">
                    <h3 className="footer-headtext">Contact US</h3>
                    <p className="footer-text contact-number">+91-95999 99898 </p>
                    <div className="trust-line mt-3">
                        <p className="footer-text mb-1">Any distress? Any bad experience?</p>
                        <p className="footer-text">Write to us here: <a href="mailto:sandeep@mo-save.com" className="trust-email">sandeep@mo-save.com</a></p>
                    </div>
                </div>
            </div>

            {/* Right Column */}
            <div className="footer-col right-sect">
                <h3 className="footer-headtext">Policies</h3>
                <div className='link-group'>

                    <Link to="/terms-conditions" className="footer-link">T&C</Link>
                    <Link to="/about-us" className="footer-link">About us</Link>
                    <Link to="/privacy-policy" className="footer-link">Privacy policy</Link>
                    <Link to="/refund-policy" className="footer-link">Refund policy</Link>
                    <Link to="/feedback" className="footer-link footer-link-highlight">Share Feedback ✨</Link>
                </div>

                <div className="footer-legal">
                    <p className="footer-text-small">
                        Copyright &copy; {new Date().getFullYear()} mWin Fintech Private Limited
                    </p>
                    <p className="footer-text-small">
                        Powered by mWin Fintech Private Limited
                    </p>
                </div>
            </div>
        </div>
    </footer>
  );
};

export default Footer;


