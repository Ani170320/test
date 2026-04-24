import React from 'react';
import { FaLock, FaMobileAlt } from 'react-icons/fa';
import '../css/LoginPromptModal.css';

interface LoginPromptModalProps {
    isOpen: boolean;
    onClose: () => void;
    onContinue: () => void;
}

const LoginPromptModal: React.FC<LoginPromptModalProps> = ({ isOpen, onClose, onContinue }) => {
    if (!isOpen) return null;

    return (
        <div className="prompt-overlay" onClick={onClose}>
            <div className="prompt-modal" onClick={(e) => e.stopPropagation()}>
                <button className="prompt-close-btn" onClick={onClose}>&times;</button>
                
                <div className="prompt-icon-container premium-glow">
                    <FaLock className="prompt-icon" />
                </div>

                <h2 className="prompt-title">Login to Continue</h2>
                
                <p className="prompt-description">
                   Login to unlock AI-powered savings and exclusive offers for your cards.
                </p>

                <div className="prompt-trust-line">
                    <span className="trust-icon">🔒</span> Secure login • OTP based • No spam
                </div>

                <div className="prompt-actions">
                    <button className="prompt-btn-primary" onClick={onContinue}>
                        <FaMobileAlt className="btn-icon" /> Login with Mobile Number
                    </button>
                    <button className="prompt-btn-secondary" onClick={onClose}>
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginPromptModal;


