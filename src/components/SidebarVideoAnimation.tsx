import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../css/SidebarVideoAnimation.css';

const SidebarVideoAnimation = () => {
    const [step, setStep] = useState(0);

    // Animation Steps Sequence
    useEffect(() => {
        const interval = setInterval(() => {
            setStep((prev) => (prev + 1) % 4);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="sidebar-video-container">
            <div className="video-mockup-frame">
                {/* Header of the mockup */}
                <div className="mockup-header">
                    <div className="mockup-dots">
                        <span></span><span></span><span></span>
                    </div>
                    <div className="mockup-url">hisave.ai</div>
                </div>

                <div className="mockup-body">
                    <AnimatePresence mode="wait">
                        {step === 0 && (
                            <motion.div 
                                key="step0"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.1 }}
                                className="step-content"
                            >
                                <div className="card-save-visual">
                                    <motion.div 
                                        className="floating-card hdfc"
                                        animate={{ y: [20, -10, 20], rotate: [-2, 2, -2] }}
                                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                    >
                                        <div className="card-chip"></div>
                                        <div className="card-name">HDFC BANK</div>
                                        <div className="card-number">•••• 4821</div>
                                    </motion.div>
                                    <div className="save-action-indicator">
                                        <motion.div 
                                            className="save-btn-sim"
                                            animate={{ scale: [1, 1.1, 1] }}
                                            transition={{ duration: 1.5, repeat: Infinity }}
                                        >
                                            Save Card
                                        </motion.div>
                                    </div>
                                    <h4 className="step-label">1. Save your cards once</h4>
                                </div>
                            </motion.div>
                        )}

                        {step === 1 && (
                            <motion.div 
                                key="step1"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="step-content"
                            >
                                <div className="chat-visual">
                                    <div className="chat-bubble user">
                                        "Shopping for a laptop. Any offers on VISA?"
                                    </div>
                                    <motion.div 
                                        className="typing-indicator"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.5 }}
                                    >
                                        <span></span><span></span><span></span>
                                    </motion.div>
                                    <h4 className="step-label">2. Ask HiSAVE AI</h4>
                                </div>
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div 
                                key="step2"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="step-content"
                            >
                                <div className="result-visual">
                                    <div className="chat-bubble ai">
                                        <p>Use <strong>HDFC Signature</strong>!</p>
                                        <div className="offer-tag">₹2,000 SAVED</div>
                                        <p className="code-line">Redeem: <strong>XYZ.com</strong></p>
                                    </div>
                                    <h4 className="step-label">3. Instant Savings</h4>
                                </div>
                            </motion.div>
                        )}

                        {step === 3 && (
                            <motion.div 
                                key="step3"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.2 }}
                                className="step-content"
                            >
                                <div className="summary-visual">
                                    <div className="savings-meter">
                                        <svg viewBox="0 0 100 100" className="meter-svg">
                                            <circle cx="50" cy="50" r="45" className="meter-bg" />
                                            <motion.circle 
                                                cx="50" cy="50" r="45" 
                                                className="meter-fill"
                                                initial={{ pathLength: 0 }}
                                                animate={{ pathLength: 0.75 }}
                                                transition={{ duration: 1.5, ease: "easeOut" }}
                                            />
                                        </svg>
                                        <div className="meter-text">
                                            <span className="total">₹15,400</span>
                                            <span className="sub">Saved so far</span>
                                        </div>
                                    </div>
                                    <h4 className="step-label">HiSAVE helps you win</h4>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default SidebarVideoAnimation;
