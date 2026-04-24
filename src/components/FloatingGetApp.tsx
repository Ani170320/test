import React, { useState, useRef, useEffect } from 'react';
import '../css/FloatingGetApp.css';

const FloatingGetApp = () => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    return (
        <div className="floating-get-app-container">
            <button 
                className={`floating-get-app-btn ${isOpen ? 'active' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
            >
                <img src="/assets/android.png" alt="Get App" className="floating-app-icon" />
                <span className="floating-app-text">Get App</span>
            </button>

            {isOpen && (
                <div className="floating-app-dropdown" ref={dropdownRef}>
                    <div className="floating-app-content">
                        <h3 className="floating-app-title">Experience HiSAVE AI</h3>
                        <p className="floating-app-subtitle">Exclusive deals on our mobile app.</p>
                        <div className="floating-app-links">
                            <a href="https://play.google.com/store/apps/details?id=com.hisave.hisaveapp" target="_blank" rel="noopener noreferrer">
                                <img src="/assets/playstore.png" alt="Google Play" />
                            </a>
                            <a href="https://apps.apple.com/in/app/hisave/id6448925267" target="_blank" rel="noopener noreferrer">
                                <img src="/assets/appstore.png" alt="App Store" />
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FloatingGetApp;


