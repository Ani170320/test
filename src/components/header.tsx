// src/components/Header.tsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Oval } from 'react-loader-spinner';
import '../css/header.css'

import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import { useCart } from '../context/CartContext';


const HiSaveAILogo = () => (
    <svg width="54" height="54" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="ai-logo-svg">
        <circle cx="50" cy="50" r="48" fill="white" stroke="#E2E8F0" strokeWidth="2.5" />
        <text x="43" y="55" fontFamily="'Inter', sans-serif" fontWeight="900" fontSize="36" fill="#E25821" textAnchor="middle">Hi</text>
        <path d="M 72 16 Q 72 28 84 32 Q 72 36 72 48 Q 72 36 60 32 Q 72 28 72 16" fill="url(#starGrad)" />
        <path d="M 22 70 Q 22 54 36 54 L 64 54 Q 78 54 78 70 L 78 98 L 22 98 Z" fill="white" stroke="#CBD5E1" strokeWidth="3" />
        <circle cx="38" cy="74" r="8" fill="white" stroke="#CBD5E1" strokeWidth="2.5" />
        <circle cx="38" cy="74" r="4" fill="black" />
        <circle cx="62" cy="74" r="8" fill="white" stroke="#CBD5E1" strokeWidth="2.5" />
        <circle cx="62" cy="74" r="4" fill="black" />
        <defs>
            <linearGradient id="starGrad" x1="60" y1="16" x2="84" y2="48">
                <stop offset="0%" stopColor="#E25821" />
                <stop offset="100%" stopColor="#f97316" />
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
                <Oval visible={true} height="80" width="80" color="#f97316" />
            </div>
        ) : (
        <div className="header-parent">

            {/* ================= DESKTOP HEADER ================= */}
            <div className='lap-tab header-section'> 
                <div className="logo-section" onClick={goToHome} style={{ cursor: 'pointer' }}>
                    <img src="/assets/hisave_logo.png" alt="HiSAVE" className="header-logo" />
                </div>

                <div className="center-nav-links">
                    <button className="nav-link-btn" onClick={goToHome}>HOME</button>
                    <button className="nav-link-btn" onClick={onMyCardsClick}>MYCARDS</button>
                    <button className="nav-link-btn" onClick={goToAi}>HISAVEAI</button>
                    <button className="nav-link-btn" onClick={() => navigate('/pricing')}>MY PLANS</button>
                </div>

                <div className="profile-section-right">
                    <button className="nav-link-btn" onClick={toggleProfile} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {uid ? (user?.user_name || 'Profile') : 'Profile'}
                        {uid && (
                            <span className="header-credits-mention">
                                {user?.ai_credits_remaining ?? 0} Credits
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {/* ================= MOBILE HEADER ================= */}
            <div className='mob mob-header-section'> 
                <div className="mob-top-row">
                    <div className="logo-section" onClick={goToHome}>
                        <img src="/assets/hisave_logo.png" alt="HiSAVE" className="header-logo" />
                    </div>


                </div>

                <div className="mob-nav-belt">

                    <button className="nav-link-btn-mob" onClick={onMyCardsClick}>My Cards</button>
                    <button className="nav-link-btn-mob" onClick={goToAi}>HiSAVE AI</button>
                    <button className="nav-link-btn-mob" onClick={() => navigate('/pricing')}>My Plans</button>
                    <button className="nav-link-btn-mob" onClick={toggleProfile} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        Profile
                        {uid && (
                             <span className="header-credits-mention-mob">
                                ({user?.ai_credits_remaining ?? 0})
                             </span>
                        )}
                    </button>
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


