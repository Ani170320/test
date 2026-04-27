import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import HomeService from '../services/HomeService';
import { Oval } from 'react-loader-spinner';
import { FaReceipt, FaSignOutAlt, FaTimes, FaRegCalendarAlt, FaStar } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

import '../css/profile.css';
import PaymentHistoryModal from './PaymentHistoryModal';

interface EditProfileModalProps {
    onClose: () => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ onClose }) => {
    const { user, uid, setUser } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setLoading] = useState(false);
    const [isHistoryOpen, setHistoryOpen] = useState(false);
    const [historyData, setHistoryData] = useState<any[]>([]);
    const [isHistoryLoading, setHistoryLoading] = useState(true);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const { logout } = useAuth();

    const formatDateForInput = (dateStr: string) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return '';
            return date.toISOString().split('T')[0];
        } catch {
            return '';
        }
    };

    const [formData, setFormData] = useState({
        user_name: user?.user_name || '',
        gender: user?.gender || 'Male',
        dob: formatDateForInput(user?.dob || ''),
        profession: user?.profession || '',
    });

    React.useEffect(() => {
        // Lock body scroll
        document.body.style.overflow = 'hidden';
        
        const prefetchHistory = async () => {
            if (!uid) return;
            setHistoryLoading(true);
            try {
                const params = { uid, phone_number: user?.phone_number || user?.phone || '' };
                const [paymentRes] = await Promise.allSettled([
                    HomeService.getPaymentHistory(params),
                ]);

                if (paymentRes.status === 'fulfilled') {
                    const data = Array.isArray(paymentRes.value) ? paymentRes.value :
                        (paymentRes.value.payment_history || paymentRes.value.history || paymentRes.value.transactions || []);
                    setHistoryData(data);

                    const summary = paymentRes.value.summary;
                    if (summary && setUser) {
                        setUser((prev: any) => ({
                            ...prev,
                            ai_credits_used: summary.credits_used ?? summary.used ?? prev?.ai_credits_used,
                            ai_credits_allowance: summary.credits_allowance ?? summary.allowance ?? prev?.ai_credits_allowance,
                            ai_credits_remaining: summary.credits_remaining ?? summary.remaining ?? prev?.ai_credits_remaining
                        }));
                    }
                }
            } catch (error) {
                console.error("Prefetch error:", error);
            } finally {
                setHistoryLoading(false);
            }
        };
        prefetchHistory();

        return () => {
            // Restore body scroll
            document.body.style.overflow = 'unset';
        };
    }, [uid, user?.phone_number, user?.phone]);

    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setFormData((prev: any) => ({ ...prev, [name]: value }));
    };

    const isFormValid = () => {
        return (
            formData.user_name.trim() !== '' &&
            formData.gender.trim() !== '' &&
            formData.dob.trim() !== '' &&
            formData.profession.trim() !== ''
        );
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);
            const updated_payload = {
                ...user,
                ...formData,
                modified_by: "API",
                modified_date: new Date().toUTCString(),
            };
            const response = await HomeService.updateUser(updated_payload);
            const user_result = await HomeService.getUser({ uid });
            setUser(user_result);
            setLoading(false);
            onClose();
            toast.success("Profile updated successfully!");
        } catch (error) {
            setLoading(false);
            console.error('Error submitting profile:', error);
            toast.error("❌ Failed to update profile.");
        }
    };

    const handleLogout = () => {
        setLoading(true);
        logout();
        navigate('/');
        setLoading(false);
        setShowLogoutConfirm(false);
        onClose();
    };

    const currentCredits = user?.ai_credits_remaining ?? 0;
    const totalCredits = user?.ai_credits_allowance ?? 154; // Fallback to 154 for demo consistency
    const creditsUsed = totalCredits - currentCredits;

    const determinePlanName = () => {
        if (user?.plan_name && user.plan_name.trim() !== '') return user.plan_name;
        if (totalCredits >= 180) return 'Annual Plan';
        if (totalCredits >= 45) return 'Quarterly Plan';
        return 'Monthly Plan';
    };

    const activePlanName = determinePlanName();

    return (
        <div className="profile-modal-overlay">
            <AnimatePresence>
                {isLoading && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="loading-overlay"
                    >
                        <Oval visible={true} height="60" width="60" color="#f97316" ariaLabel="oval-loading" />
                    </motion.div>
                )}
            </AnimatePresence>

            {!isLoading && (
                <div className="profile-modal">
                    {/* --- 👤 HEADER SECTION --- */}
                    <div className="profile-user-header">
                        <div className="user-info-cluster">
                            <div className="avatar-circle">
                                {formData.user_name.substring(0, 2).toUpperCase() || 'AN'}
                            </div>
                            <div className="user-text-details">
                                <h2>{formData.user_name || 'User'}</h2>
                            </div>
                        </div>
                        <button className="close-profile-btn" onClick={onClose}>
                            <FaTimes size={18} />
                        </button>
                    </div>

                    {/* --- ⚡ AI CREDITS BANNER --- */}
                    <div className="ai-credits-banner">
                        <div className="banner-left">
                            <div className="ai-icon-bg">
                                <FaStar size={14} />
                            </div>
                            <div className="banner-text-content">
                                <h4>{currentCredits} AI credits ready to use</h4>
                                <p>Credits refresh on your next billing cycle</p>
                            </div>
                        </div>
                        <button className="subscribe-now-btn" onClick={() => { onClose(); navigate('/pricing'); }}>
                            Subscribe Now
                        </button>
                    </div>

                    {/* --- 📋 ACTIVE PLAN CARD --- */}
                    <span className="section-label">Active Plan</span>
                    <div className="active-plan-card">
                        <div className="plan-header">
                            <div className="premium-tag">Premium</div>
                            <h3 className="plan-title">{activePlanName}</h3>
                        </div>

                        <div className="plan-progress-section">
                            <div className="progress-main">
                                <div className="progress-meta">
                                    <span>Credits used: {creditsUsed}</span>
                                    <span>{totalCredits} total</span>
                                </div>
                                <div className="dark-progress-track">
                                    <div 
                                        className="orange-progress-fill" 
                                        style={{ width: `${Math.min((creditsUsed / (totalCredits || 1)) * 100, 100)}%` }}
                                    ></div>
                                </div>
                                <button className="payment-history-btn" onClick={() => setHistoryOpen(true)}>
                                    <FaRegCalendarAlt /> Payment History
                                </button>
                            </div>
                            <div className="credits-summary">
                                <div className="credits-count">{currentCredits}</div>
                                <div className="credits-label">Credits Left</div>
                            </div>
                        </div>
                    </div>

                    {/* --- ⚙️ SETTINGS FORM --- */}
                    <div className="settings-form">
                        <span className="section-label" style={{ marginBottom: '-4px' }}>Account Settings</span>
                        
                        <div className="form-row">
                            <div className="input-field-group">
                                <label>Full Name</label>
                                <input 
                                    type="text" 
                                    name="user_name" 
                                    value={formData.user_name} 
                                    onChange={handleChange} 
                                    placeholder="Enter full name" 
                                    className="premium-input" 
                                />
                            </div>
                            <div className="input-field-group">
                                <label>Date of Birth</label>
                                <input 
                                    type="date" 
                                    name="dob" 
                                    value={formData.dob} 
                                    onChange={handleChange} 
                                    className="premium-input" 
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="input-field-group">
                                <label>Gender</label>
                                <div className="gender-toggle-row">
                                    {["Male", "Female", "Other"].map((g) => (
                                        <button 
                                            key={g} 
                                            className={`gender-btn ${formData.gender === g ? 'active' : ''}`}
                                            onClick={() => setFormData((prev: any) => ({ ...prev, gender: g }))}
                                        >
                                            {g}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="input-field-group">
                                <label>My Profession</label>
                                <input 
                                    type="text" 
                                    name="profession" 
                                    value={formData.profession} 
                                    onChange={handleChange} 
                                    placeholder="e.g. Developer" 
                                    className="premium-input" 
                                />
                            </div>
                        </div>

                        {/* --- 🔘 ACTION BUTTONS --- */}
                        <div className="profile-actions-footer">
                            <button 
                                className="save-changes-btn" 
                                disabled={!isFormValid()} 
                                onClick={handleSubmit}
                            >
                                Save Profile Changes
                            </button>
                            <button className="signout-btn-alt" onClick={() => setShowLogoutConfirm(true)}>
                                <FaSignOutAlt /> Sign Out
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Logout Confirmation */}
            <AnimatePresence>
                {showLogoutConfirm && (
                    <div className="logout-confirm-overlay" style={{
                        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', 
                        zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="logout-confirm-modal"
                            style={{ background: 'white', padding: '32px', borderRadius: '24px', textAlign: 'center', maxWidth: '360px' }}
                        >
                            <h3 style={{ margin: '0 0 12px', fontSize: '20px' }}>Sign Out?</h3>
                            <p style={{ margin: '0 0 24px', color: '#64748b' }}>Are you sure you want to logout from HiSave?</p>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button 
                                    onClick={() => setShowLogoutConfirm(false)}
                                    style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid #f1f5f9', background: 'white', fontWeight: '700' }}
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={handleLogout}
                                    style={{ flex: 1, padding: '12px', borderRadius: '12px', border: 'none', background: '#ef4444', color: 'white', fontWeight: '700' }}
                                >
                                    Logout
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {isHistoryOpen && (
                <PaymentHistoryModal
                    onClose={() => setHistoryOpen(false)}
                    initialHistory={historyData}
                    isDataLoading={isHistoryLoading}
                />
            )}
        </div>
    );
};

export default EditProfileModal;
