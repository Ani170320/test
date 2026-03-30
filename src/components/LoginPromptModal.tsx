import React from 'react';
import { FaUserCircle } from 'react-icons/fa';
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
                
                <div className="prompt-icon-container">
                    <FaUserCircle className="prompt-icon" />
                </div>

                <h2 className="prompt-title">Login to Continue</h2>
                
                <p className="prompt-description">
                    Please login to access this feature and unlock exclusive offers tailored for you.
                </p>

                <div className="prompt-actions">
                    <button className="prompt-btn-primary" onClick={onContinue}>
                        Continue with Mobile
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
