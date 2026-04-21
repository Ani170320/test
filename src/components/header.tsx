// src/components/Header.tsx
import React, { useEffect, useState, useRef } from 'react';

import { useNavigate } from 'react-router-dom';
import { Oval } from 'react-loader-spinner';
import '../css/header.css'

import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import { useCart } from '../context/CartContext';
import AiHeaderSearch from './AiHeaderSearch';



const HiSaveAILogo = () => (
  <svg width="54" height="54" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="ai-logo-svg">
    <circle cx="50" cy="50" r="48" fill="white" stroke="#E2E8F0" strokeWidth="2.5" />
    <text x="43" y="55" fontFamily="'Inter', sans-serif" fontWeight="900" fontSize="36" fill="#E25821" textAnchor="middle">Hi</text>
    
    <path d="M 72 16 Q 72 28 84 32 Q 72 36 72 48 Q 72 36 60 32 Q 72 28 72 16" fill="url(#starGrad)"/>
    
    <path d="M 22 70 Q 22 54 36 54 L 64 54 Q 78 54 78 70 L 78 98 L 22 98 Z" fill="white" stroke="#CBD5E1" strokeWidth="3" />
    
    <circle cx="38" cy="74" r="8" fill="white" stroke="#CBD5E1" strokeWidth="2.5"/>
    <circle cx="38" cy="74" r="4" fill="black"/>
    
    <circle cx="62" cy="74" r="8" fill="white" stroke="#CBD5E1" strokeWidth="2.5"/>
    <circle cx="62" cy="74" r="4" fill="black"/>

    <defs>
      <linearGradient id="starGrad" x1="60" y1="16" x2="84" y2="48">
        <stop offset="0%" stopColor="#E25821" />
        <stop offset="100%" stopColor="#1D87C9" />
      </linearGradient>
    </defs>
  </svg>
);

interface HeaderProps {
    onLoginClick: () => void;
    onProfileClick: () => void;
    onMyCardsClick: () => void;
    onAiClick?: () => void;
    onCartClick?: () => void;
}


const Header: React.FC<HeaderProps> = ({ onLoginClick, onProfileClick, onMyCardsClick, onAiClick, onCartClick }) => {

    const [isLoading, setLoading] = useState(false);
    const [showImage, setShowImage] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const getAppRef = useRef<HTMLButtonElement>(null);
    const getAppMobRef = useRef<HTMLButtonElement>(null);




    
    const navigate = useNavigate();
    
    const { uid, user, logout } = useAuth(); 
    const { searchTerm, setSearchTerm, setShowSearchResults } = useSearch();
    const { cartCount } = useCart();


    useEffect(() => {
        if (searchTerm.trim().length > 3) {
          setShowSearchResults(true);
        } else {
          setShowSearchResults(false);
        }
    }, [searchTerm, setShowSearchResults]);

    // Handle clicks outside Get App dropdown to close it
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (getAppRef.current && !getAppRef.current.contains(event.target as Node) &&
                getAppMobRef.current && !getAppMobRef.current.contains(event.target as Node)) {
                setShowImage(false);
            }
        };

        if (showImage) {
            document.addEventListener('mousedown', handleClickOutside);
        } else {
            document.removeEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showImage]);



          
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const term = e.target.value;
        setSearchTerm(term);
    };

    const getApp = () => {
        setShowImage(prev => !prev);
    };
    
    const goToAi = () => {
        if (onAiClick) {
            onAiClick();
        } else {
            navigate('/hisave-ai');
        }
    };

    const toggleProfile = () => {
        if (uid) {
            onProfileClick();
        } else {
            onLoginClick();
        }
    };



    const handleLogout = () => {
        setLoading(true);
        logout();
        navigate('/');
        setLoading(false);
        setShowLogoutConfirm(false);
    };

    
    const goToHome = () => {
        navigate('/')
        setSearchTerm('')
        setShowSearchResults(false)
    }

    return (
        <div>
        {isLoading ? (
            <div className="loading-overlay">
                <Oval visible={true} height="80" width="80" color="#1D87C9" />
            </div>
        ) : (
        <div>

            {/* ================= DESKTOP HEADER ================= */}
            <div className='lap-tab header-section'> 
                                
                <div className="nav-main-cluster">
                    <div className="logo-section">
                        <img src="/assets/hisave_logo.png" alt="HiSAVE" className="header-logo" onClick={goToHome}/>
                    </div>

                    <div className="get-app-wrapper">
                        <button ref={getAppRef} className="my-cards-btn d-flex align-items-center" onClick={getApp}>
                            <img src="/assets/android.png" alt="android" className="android-btn-icon" />
                            <span className="header-text">Get App</span>
                        </button>
                        {showImage && (
                          <div className="get-app-dropdown">
                            <div className="get-app-content">
                              <div className="get-app-left">
                                <h3 className="get-app-title">Experience the full power of HiSAVE AI</h3>
                                <p className="get-app-subtitle">Download the app for exclusive card deals and real-time alerts.</p>
                                <div className="get-app-links">
                                  <a href="https://play.google.com/store/apps/details?id=com.hisave.hisaveapp" target="_blank" rel="noopener noreferrer">
                                    <img src="/assets/playstore.png" alt="Google Play" className="app-link-img" />
                                  </a>
                                  <a href="https://apps.apple.com/in/app/hisave/id6448925267" target="_blank" rel="noopener noreferrer">
                                    <img src="/assets/appstore.png" alt="App Store" className="app-link-img" />
                                  </a>
                                </div>
                              </div>
                              <div className="get-app-right">
                                <img src="/assets/iphone_mockup.png" alt="HiSAVE App" className="phone-mockup" />
                              </div>
                            </div>
                          </div>
                        )}
                    </div>

                    <button className="nav-btn my-cards-btn" onClick={onMyCardsClick}>
                        <span className="my-cards-icon">💳</span> My Cards
                    </button>
                    
                    <AiHeaderSearch 
                        onPromptAuth={() => onLoginClick()} 
                    />
                </div>




                <div className="right-section d-flex align-items-center">


                    {/* ✅ HiSave AI Button */}
                    <div className="ai-logo-wrapper" onClick={goToAi} title="HiSAVE AI">
                        <div className="ai-btn">
                            <HiSaveAILogo />
                        </div>
                        <span className="logo-text-ai"><span className="brand-orange">Hi</span><span className="brand-blue">SAVE</span> AI</span>
                    </div>





                    <div className="ai-logo-wrapper" onClick={onCartClick} title="My Cart">
                        <div className="cart-section">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="cart-icon-svg">
                                <path d="M1 1H5L7.68 14.39C7.77144 14.8504 8.02191 15.264 8.38751 15.5583C8.75311 15.8526 9.2107 16.009 9.68 16H19.4C19.8693 16.009 20.3269 15.8526 20.6925 15.5583C21.0581 15.264 21.3086 14.8504 21.4 14.39L23 6H6" stroke="#1D87C9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <circle cx="9" cy="21" r="1" stroke="#1D87C9" strokeWidth="2"/>
                                <circle cx="20" cy="21" r="1" stroke="#1D87C9" strokeWidth="2"/>
                            </svg>
                            {cartCount > 0 && <span className="cart-count-badge">{cartCount}</span>}
                        </div>
                        <span className="logo-text-ai">MY <span className="brand-blue">CART</span></span>
                    </div>





                    <div className="login-wrapper">

                        {uid && user?.ai_credits_remaining !== undefined && (
                            <div className={`header-credits-pill ${user.ai_credits_remaining <= 5 ? 'low' : ''}`} title="Available AI Credits">
                                ⚡{user.ai_credits_remaining}
                            </div>
                        )}
                        <div className="login-section" onClick={toggleProfile}>
                            <span className="header-text login-text">
                                {uid ? (user?.user_name || `My Profile`) : 'Login'}
                            </span>
                        </div>
                    </div>

                </div>
            </div>

            {/* ================= MOBILE HEADER ================= */}
            <div className='mob mob-header-section'> 
                
                <div className="logo-section">
                   <img src="/assets/hisave_logo.png" alt="HiSAVE" className="header-logo" onClick={goToHome}/>
                </div>

                <div className="get-app-wrapper mob-btn-fix">
                    <button ref={getAppMobRef} className="my-cards-btn d-flex align-items-center" onClick={getApp}>
                        <img src="/assets/android.png" alt="android" className="android-btn-icon" />
                        <span className="header-text">Get App</span>
                    </button>
                    {showImage && (
                      <div className="get-app-dropdown mobile-app-fix">
                        <div className="get-app-content">
                          <div className="get-app-left">
                            <h3 className="get-app-title">Experience the full power of HiSAVE AI</h3>
                            <p className="get-app-subtitle">Download the app for exclusive card deals and real-time alerts.</p>
                            <div className="get-app-links">
                              <a href="https://play.google.com/store/apps/details?id=com.hisave.hisaveapp" target="_blank" rel="noopener noreferrer">
                                <img src="/assets/playstore.png" alt="Google Play" className="app-link-img" />
                              </a>
                              <a href="https://apps.apple.com/in/app/hisave/id6448925267" target="_blank" rel="noopener noreferrer">
                                <img src="/assets/appstore.png" alt="App Store" className="app-link-img" />
                              </a>
                            </div>
                          </div>
                          <div className="get-app-right">
                            <img src="/assets/iphone_mockup.png" alt="HiSAVE App" className="phone-mockup" />
                          </div>
                        </div>
                      </div>
                    )}
                </div>


                <div className="right-section d-flex align-items-center">


                    {/* ✅ AI Button Mobile */}
                    <div className="ai-logo-wrapper" style={{ marginRight: "12px" }} onClick={goToAi} title="HiSAVE AI">
                        <div className="ai-btn">
                            <HiSaveAILogo />
                        </div>
                        <span className="logo-text-ai"><span className="brand-orange">Hi</span><span className="brand-blue">SAVE</span> AI</span>
                    </div>






                    <div className="ai-logo-wrapper" onClick={onCartClick} title="My Cart">
                        <div className="cart-section">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="cart-icon-svg">
                                <path d="M1 1H5L7.68 14.39C7.77144 14.8504 8.02191 15.264 8.38751 15.5583C8.75311 15.8526 9.2107 16.009 9.68 16H19.4C19.8693 16.009 20.3269 15.8526 20.6925 15.5583C21.0581 15.264 21.3086 14.8504 21.4 14.39L23 6H6" stroke="#1D87C9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <circle cx="9" cy="21" r="1" stroke="#1D87C9" strokeWidth="2"/>
                                <circle cx="20" cy="21" r="1" stroke="#1D87C9" strokeWidth="2"/>
                            </svg>
                            {cartCount > 0 && <span className="cart-count-badge">{cartCount}</span>}
                        </div>
                        <span className="logo-text-ai">MY <span className="brand-blue">CART</span></span>
                    </div>





                    <div className="login-wrapper">

                        {uid && user?.ai_credits_remaining !== undefined && (
                            <div className={`header-credits-pill ${user.ai_credits_remaining <= 5 ? 'low' : ''}`} title="Available AI Credits">
                                ⚡{user.ai_credits_remaining}
                            </div>
                        )}
                        <div className="login-section" onClick={toggleProfile}>
                            <span className="header-text login-text">
                                {uid ? (user?.user_name || `My Profile`) : 'Login'}
                            </span>
                        </div>
                    </div>

                </div>
            </div>

            {/* Logout Confirmation Modal */}
            {showLogoutConfirm && (
                <div className="logout-confirm-overlay">
                    <div className="logout-confirm-modal">
                        <h3 className="animated-signout">Sign Out?</h3>
                        <p>Are you sure you want to logout?</p>
                        <div className="logout-confirm-actions">
                            <button className="logout-btn-no" onClick={() => setShowLogoutConfirm(false)}>Cancel</button>
                            <button className="logout-btn-yes" onClick={handleLogout}>Logout</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
        )}
        </div>
    );
};

export default Header;
