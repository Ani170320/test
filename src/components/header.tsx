// src/components/Header.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Oval } from 'react-loader-spinner';
import '../css/header.css'

import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';

const HiSaveAILogo = () => (
  <svg width="54" height="54" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="ai-logo-svg">
    <circle cx="50" cy="50" r="48" fill="white" stroke="#E2E8F0" strokeWidth="2.5" />
    <text x="43" y="55" fontFamily="'Inter', sans-serif" fontWeight="900" fontSize="36" fill="#F97316" textAnchor="middle">Hi</text>
    
    <path d="M 72 16 Q 72 28 84 32 Q 72 36 72 48 Q 72 36 60 32 Q 72 28 72 16" fill="url(#starGrad)"/>
    
    <path d="M 22 70 Q 22 54 36 54 L 64 54 Q 78 54 78 70 L 78 98 L 22 98 Z" fill="white" stroke="#CBD5E1" strokeWidth="3" />
    
    <circle cx="38" cy="74" r="8" fill="white" stroke="#CBD5E1" strokeWidth="2.5"/>
    <circle cx="38" cy="74" r="4" fill="black"/>
    
    <circle cx="62" cy="74" r="8" fill="white" stroke="#CBD5E1" strokeWidth="2.5"/>
    <circle cx="62" cy="74" r="4" fill="black"/>

    <defs>
      <linearGradient id="starGrad" x1="60" y1="16" x2="84" y2="48">
        <stop offset="0%" stopColor="#F97316" />
        <stop offset="100%" stopColor="#3B82F6" />
      </linearGradient>
    </defs>
  </svg>
);

interface HeaderProps {
    onLoginClick: () => void;
    onProfileClick: () => void;
    onMyCardsClick: () => void;
    onAiClick?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onLoginClick, onProfileClick, onMyCardsClick, onAiClick }) => {
    const [isLoading, setLoading] = useState(false);
    const [showImage, setShowImage] = useState(false);
    
    const navigate = useNavigate();
    
    const { uid, setUID, setUser, user } = useAuth(); 
    const { searchTerm, setSearchTerm, setShowSearchResults } = useSearch();

    useEffect(() => {
        if (searchTerm.trim().length > 3) {
          setShowSearchResults(true);
        } else {
          setShowSearchResults(false);
        }
    }, [searchTerm, setShowSearchResults]);
          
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

    const handleLogout = () => {
        setLoading(true);
        localStorage.removeItem('uid');
        localStorage.removeItem('user');
        setUID(null);
        setUser(null);
        navigate('/');
        setLoading(false);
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
                <Oval visible={true} height="80" width="80" color="#3b82f6" />
            </div>
        ) : (
        <div>

            {/* ================= DESKTOP HEADER ================= */}
            <div className='lap-tab header-section'> 
                                
                <div className="logo-section">
                    <img src="/assets/hisave_logo.png" alt="HiSave" className="header-logo" onClick={goToHome}/>
                </div>
                <button className="nav-btn my-cards-btn" onClick={onMyCardsClick}>
                    <span className="my-cards-icon">💳</span> My Cards
                </button>
                <div className="mob-search-section-1">
                    <div className='search-img-1'>
                        <img src="/assets/search.png" alt="Search" className="search-icon-1 w-5 h-5 mr-2" />
                    </div>  
                    
                    <div>
                        <input 
                            type="text" 
                            placeholder="Search" 
                            value={searchTerm} 
                            className="search-bar"
                            onChange={handleInputChange}
                        />
                    </div>
                </div>

                <div className="right-section d-flex flex-grow-1 justify-content-end align-items-center">

                    {/* ✅ HiSave AI Button */}
                    <div className="ai-logo-wrapper" onClick={goToAi} title="HiSave AI">
                        <div className="ai-btn">
                            <HiSaveAILogo />
                        </div>
                        <span className="logo-text-ai"><span className="brand-orange">Hi</span><span className="brand-blue">Save</span> AI</span>
                    </div>

                    <div className="getapp-section d-flex align-items-center" onClick={getApp}>
                        <img src="/assets/android.png" alt="android" className="android-icon m-2" />
                        <span className="header-text">Get The App</span>
                        {showImage && (
                            <img src="/assets/get-app.png" alt="Download App" className="get-app-img w-28" />
                        )}
                    </div>
                
                    <div className="login-wrapper">
                        {uid && user?.ai_credits_remaining !== undefined && (
                            <div className={`header-credits-pill ${user.ai_credits_remaining <= 5 ? 'low' : ''}`} title="Available AI Credits">
                                ⚡{user.ai_credits_remaining}
                            </div>
                        )}
                        <div className="login-section" onClick={!uid ? onLoginClick : undefined}>
                            <span className="header-text login-text">
                                {uid ? (user?.user_name || `My Profile`) : 'Login'}
                            </span>
                        </div>
                        {uid && (
                            <ul className="profile-dropdown">
                                <li onClick={onProfileClick}>{user?.user_name || "My Profile"}</li>
                                <li onClick={handleLogout}>Logout</li>
                            </ul>
                        )}
                    </div>
                </div>
            </div>

            {/* ================= MOBILE HEADER ================= */}
            <div className='mob mob-header-section'> 
                
                <div className="logo-section">
                   <img src="/assets/hisave_logo.png" alt="HiSave" className="header-logo" onClick={goToHome}/>
                </div>

                <div className="right-section d-flex flex-grow-1 justify-content-end align-items-center">

                    {/* ✅ AI Button Mobile */}
                    <div className="ai-logo-wrapper" style={{ marginRight: "12px" }} onClick={goToAi} title="HiSave AI">
                        <div className="ai-btn">
                            <HiSaveAILogo />
                        </div>
                        <span className="logo-text-ai"><span className="brand-orange">Hi</span><span className="brand-blue">Save</span> AI</span>
                    </div>

                    <div className="login-wrapper">
                        {uid && user?.ai_credits_remaining !== undefined && (
                            <div className={`header-credits-pill ${user.ai_credits_remaining <= 5 ? 'low' : ''}`} title="Available AI Credits">
                                ⚡{user.ai_credits_remaining}
                            </div>
                        )}
                        <div className="login-section" onClick={!uid ? onLoginClick : undefined}>
                            <span className="header-text login-text">
                                {uid ? (user?.user_name || `My Profile`) : 'Login'}
                            </span>
                        </div>
                        {uid && (
                            <ul className="profile-dropdown">
                                <li onClick={onProfileClick}>{user?.user_name || "My Profile"}</li>
                                <li onClick={handleLogout}>Logout</li>
                            </ul>
                        )}
                    </div>
                </div>
            </div>

        </div>
        )}
        </div>
    );
};

export default Header;
 Header;