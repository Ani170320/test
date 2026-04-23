// src/components/Header.tsx
import React, { useEffect } from 'react';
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
    const [isLoading, setLoading] = React.useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = React.useState(false);
    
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
        <div className="header-parent">

            {/* ================= DESKTOP HEADER ================= */}
            <div className='lap-tab header-section'> 
                <div className="nav-main-cluster">
                    <div className="logo-section">
                        <img src="/assets/hisave_logo.png" alt="HiSAVE" className="header-logo" onClick={goToHome}/>
                    </div>

                    <button className="nav-btn home-nav-btn" onClick={goToHome}>
                        <span className="my-cards-icon">🏠</span> Home
                    </button>

                    <button className="nav-btn my-cards-btn" onClick={onMyCardsClick}>
                        <span className="my-cards-icon">💳</span> My Cards
                    </button>

                    <button className="nav-btn my-cards-btn vouchers-btn-badge" onClick={() => navigate('/voucher')}>
                        <span className="my-cards-icon">🎟️</span> Vouchers
                        <span className="new-tag-badge">NEW</span>
                    </button>
                </div>

                <AiHeaderSearch onPromptAuth={() => onLoginClick()} />

                <div className="right-section d-flex align-items-center">

                    <div className="ai-logo-wrapper" onClick={goToAi} title="HiSAVE AI">
                        <div className="ai-btn">
                            <HiSaveAILogo />
                        </div>
                    </div>

                    <div className="ai-logo-wrapper" onClick={onCartClick} title="My Cart">
                        <div className="cart-icon-outer">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M1 1H5L7.68 14.39C7.77144 14.8504 8.02191 15.264 8.38751 15.5583C8.75311 15.8526 9.2107 16.009 9.68 16H19.4C19.8693 16.009 20.3269 15.8526 20.6925 15.5583C21.0581 15.264 21.3086 14.8504 21.4 14.39L23 6H6" stroke="#1D87C9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <circle cx="9" cy="21" r="1" stroke="#1D87C9" strokeWidth="2"/>
                                <circle cx="20" cy="21" r="1" stroke="#1D87C9" strokeWidth="2"/>
                            </svg>
                            {cartCount > 0 && <span className="cart-badge-yellow">{cartCount}</span>}
                        </div>
                    </div>

                    <div className="login-wrapper">
                        {uid && user?.ai_credits_remaining !== undefined && (
                            <div className="header-credits-pill" title="Available AI Credits">
                                ⚡{user.ai_credits_remaining}
                            </div>
                        )}
                        <div className="profile-circle-trigger" onClick={toggleProfile} title={uid ? (user?.user_name || 'My Profile') : 'Login'}>
                            <div className="profile-avatar-circle-main">
                                {uid ? <span>👤</span> : 'L'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ================= MOBILE HEADER ================= */}
            <div className='mob mob-header-section'> 
                <div className="logo-section">
                   <img src="/assets/hisave_logo.png" alt="HiSAVE" className="header-logo" onClick={goToHome}/>
                </div>

                <div className="right-section d-flex align-items-center">
                    <div className="ai-logo-wrapper" style={{ marginRight: "8px" }} onClick={goToAi}>
                        <div className="ai-btn" style={{width: '40px', height: '40px'}}>
                            <HiSaveAILogo />
                        </div>
                    </div>

                    <div className="ai-logo-wrapper" onClick={onCartClick} style={{ marginRight: "8px" }}>
                        <div className="cart-icon-outer" style={{width: '40px', height: '40px'}}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                <path d="M1 1H5L7.68 14.39C7.77144 14.8504 8.02191 15.264 8.38751 15.5583C8.75311 15.8526 9.2107 16.009 9.68 16H19.4C19.8693 16.009 20.3269 15.8526 20.6925 15.5583C21.0581 15.264 21.3086 14.8504 21.4 14.39L23 6H6" stroke="#1D87C9" strokeWidth="2"/>
                            </svg>
                            {cartCount > 0 && <span className="cart-badge-yellow">{cartCount}</span>}
                        </div>
                    </div>

                    <div className="login-wrapper">
                        {uid && user?.ai_credits_remaining !== undefined && (
                            <div className="header-credits-pill" style={{top: '-4px', right: '-4px', fontSize: '8px'}}>
                                ⚡{user.ai_credits_remaining}
                            </div>
                        )}
                        <div className="profile-circle-trigger" onClick={toggleProfile} style={{width: '40px', height: '40px'}}>
                            <div className="profile-avatar-circle-main" style={{fontSize: '16px'}}>
                                {uid ? <span>👤</span> : 'L'}
                            </div>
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
