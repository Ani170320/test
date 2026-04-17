import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import HomeService from '../services/HomeService';
import { Oval } from 'react-loader-spinner';
import { FaReceipt, FaTicketAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';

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

                    // Update user context if summary is present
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
    }, [uid, user?.phone_number, user?.phone]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
            console.log('Profile updated:', response.data);
            
            // Refresh local user data
            const user_result = await HomeService.getUser({ uid });
            setUser(user_result);
            setLoading(false);
            onClose();
        } catch (error) {
            setLoading(false);
            console.error('Error submitting profile:', error);
            toast.error("❌ Failed to update profile. Please try again.");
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
    const totalCredits = user?.ai_credits_allowance ?? 0; // Default to 0, backend provides the allowance

    const determinePlanName = () => {
        if (user?.plan_name && user.plan_name.trim() !== '') {
            return user.plan_name;
        }
        if (totalCredits >= 180) return 'Annual Plan (Premium)';
        if (totalCredits >= 45) return 'Quarterly Plan (Standard)';
        if (totalCredits >= 15) return 'Monthly Plan (Starter)';
        return 'Free Trial Plan';
    };

    const activePlanName = determinePlanName();

    return (
        <div className="profile-modal-overlay">
            {isLoading ? (
                <div className="loading-overlay">
                    <Oval visible={true} height="60" width="60" color="#1D87C9" ariaLabel="oval-loading" />
                </div>
            ) : (
                <div className="profile-modal expanded-dashboard shadow-lg">
                    <div className="modal-header border-0 pb-1">
                        <h5 className="modal-title w-100 text-center fw-bold text-gradient">Account Details</h5>
                        <button type="button" onClick={onClose} className="close-x" aria-label="Close">
                            ×
                        </button>
                    </div>

                    <div className="modal-body custom-scrollbar pt-2">
                        {/* 🚀 TOP: Credits Hero Column */}
                        <div className="dashboard-top-section mb-2">
                            {currentCredits < 5 ? (
                                <div className="warning-alert">
                                    <span className="warning-icon">⚠️</span>
                                    Only {currentCredits} credits left. Subscribe to continue.
                                </div>
                            ) : (
                                <div className="status-alert">
                                    <span className="status-icon">✨</span>
                                    You're all set! {currentCredits} AI credits ready to use.
                                </div>
                            )}
                            <div className="recharge-container">
                                <button className="recharge-btn-saas" onClick={() => { onClose(); navigate('/pricing'); }}>
                                    Subscribe Now
                                </button>
                            </div>
                        </div>

                        {/* 📋 MIDDLE: Active Plan Info */}
                        <div className="dashboard-card plan-info mb-2">
                            <span className="section-subtitle">Active Plan</span>
                            <div className="d-flex justify-content-between align-items-center">
                                <h4 className="plan-name-display mt-1">{activePlanName}</h4>
                                <div className="plan-credits-status">
                                    <span className="status-label">Credits Left: </span>
                                    <span className="status-value">{currentCredits}</span>
                                </div>
                            </div>
                            
                            <p className="plan-meta mb-2">{totalCredits} Total Credits</p>
                            
                            {/* Restored Progress Bar */}
                            <div className="progress-bar-container mb-3">
                                <div 
                                    className="progress-fill" 
                                    style={{ width: `${Math.min((currentCredits / (totalCredits || 1)) * 100, 100)}%` }}
                                ></div>
                            </div>

                            <div className="d-flex gap-2">
                                <button 
                                    onClick={() => setHistoryOpen(true)} 
                                    style={{
                                        padding: '8px 16px',
                                        backgroundColor: '#f8fafc',
                                        color: '#475569',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        fontWeight: '600',
                                        fontSize: '13px',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                                >
                                    <FaReceipt size={14} /> Payment History
                                </button>

                                <button 
                                    onClick={() => { onClose(); navigate('/voucher'); }} 
                                    style={{
                                        padding: '8px 16px',
                                        backgroundColor: '#f8fafc',
                                        color: '#1D87C9',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        fontWeight: '600',
                                        fontSize: '13px',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                                >
                                    <FaTicketAlt size={14} /> My Vouchers
                                </button>
                            </div>
                        </div>

                        {/* 👤 BOTTOM: Account Settings Form (2 columns) */}
                        <div className="dashboard-card form-section-saas">
                            <span className="section-subtitle mb-3 d-block">Account Settings</span>
                            
                            <div className="form-grid">
                                <div className="form-column">
                                    <div className="form-group mb-3">
                                        <label className="input-label">Full Name</label>
                                        <input type="text" name="user_name" value={formData.user_name} onChange={handleChange} placeholder="Update name" className="saas-input" />
                                    </div>

                                    <div className="form-group mb-3">
                                        <label className="input-label">Gender</label>
                                        <div className="radio-container-row">
                                            {["Male", "Female", "Others"].map((g) => (
                                                <label key={g} className={`radio-pill-item ${formData.gender === g ? 'active' : ''}`}>
                                                    <input type="radio" name="gender" value={g} checked={formData.gender === g} onChange={handleChange} />
                                                    <span>{g}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="form-column">
                                    <div className="form-group mb-3">
                                        <label className="input-label">Date Of Birth</label>
                                        <input type="date" name="dob" value={formData.dob} onChange={handleChange} className="saas-input" />
                                    </div>

                                    <div className="form-group mb-3">
                                        <label className="input-label">My Profession</label>
                                        <input type="text" name="profession" value={formData.profession} onChange={handleChange} placeholder="e.g. Designer" className="saas-input" />
                                    </div>
                                </div>
                            </div>

                            <div className="form-footer mt-4">
                                <button className={`save-btn-horizontal ${isFormValid() ? 'active' : ''}`} disabled={!isFormValid()} onClick={handleSubmit}>
                                    Save Profile Changes
                                </button>
                                <button className="profile-logout-btn" onClick={() => setShowLogoutConfirm(true)}>
                                    Sign Out
                                </button>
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
