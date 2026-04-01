import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FaCheckCircle, FaTimesCircle, FaExclamationCircle, FaReceipt, FaHistory, FaBolt } from 'react-icons/fa';
import { ColorRing } from 'react-loader-spinner';
import '../css/PaymentHistory.css';

interface PaymentHistoryModalProps {
    onClose: () => void;
    initialHistory?: Transaction[];
    initialUsage?: UsageRecord[];
    isDataLoading?: boolean;
}

interface Transaction {
    id: string;
    date?: string;
    plan_name?: string;
    amount?: number;
    credits?: number;
    credits_remaining?: number;
    status: 'SUCCESS' | 'FAILED' | 'PROCESSING' | 'PENDING';
    isFreeTrial?: boolean;
}

interface UsageRecord {
    id: string;
    creditsUsed: number;
    feature: string;
    time: string;
}

const PaymentHistoryModal: React.FC<PaymentHistoryModalProps> = ({ 
    onClose, 
    initialHistory = [], 
    initialUsage = [], 
    isDataLoading = false 
}) => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'purchase' | 'usage'>('purchase');
    
    // Inject Free Trial into the provided history if it doesn't already have it
    const getFinalHistory = () => {
        const hasFreeTrial = initialHistory.some(t => t.id === 'free-trial-activation');
        if (hasFreeTrial) return initialHistory;

        const freeTrialTxn: Transaction = {
            id: 'free-trial-activation',
            plan_name: 'Free Trial',
            amount: 0,
            credits: 3,
            status: 'SUCCESS',
            isFreeTrial: true
        };
        return [...initialHistory, freeTrialTxn];
    };

    const history = getFinalHistory();
    const usageHistory = initialUsage;
    const isLoading = isDataLoading;

    const getStatusClass = (status: string) => {
        switch (status.toUpperCase()) {
            case 'SUCCESS': return 'success';
            case 'FAILED':
            case 'FAILURE': return 'error';
            case 'PROCESSING':
            case 'PENDING': return 'processing';
            default: return '';
        }
    };

    const getStatusText = (status: string) => {
        switch (status.toUpperCase()) {
            case 'SUCCESS': return 'Success';
            case 'FAILED':
            case 'FAILURE': return 'Failed';
            case 'PROCESSING':
            case 'PENDING': return 'Processing';
            default: return status;
        }
    };

    return (
        <div className="history-modal-overlay">
            <div className="history-modal-card">
                <div className="history-modal-header">
                    <h2 className="history-modal-title">Account Activity</h2>
                    <button className="history-close-btn" onClick={onClose}>&times;</button>
                </div>

                <div className="history-tabs">
                    <button 
                        className={`history-tab ${activeTab === 'purchase' ? 'active' : ''}`}
                        onClick={() => setActiveTab('purchase')}
                    >
                        <FaReceipt /> Purchase History
                    </button>
                    <button 
                        className={`history-tab ${activeTab === 'usage' ? 'active' : ''}`}
                        onClick={() => setActiveTab('usage')}
                    >
                        <FaHistory /> Usage History
                    </button>
                </div>

                <div className="history-list-container custom-scrollbar">
                    {isLoading ? (
                        <div className="history-loading-wrapper">
                            <ColorRing
                                visible={true}
                                height="50"
                                width="50"
                                ariaLabel="color-ring-loading"
                                colors={['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe']}
                            />
                        </div>
                    ) : activeTab === 'purchase' ? (
                        history.length === 0 ? (
                            <div className="history-empty">
                                <FaReceipt className="history-empty-icon" />
                                <div className="history-empty-text">No purchase history yet.</div>
                            </div>
                        ) : (
                            history.map((txn, index) => (
                                <div className={`history-card ${txn.isFreeTrial ? 'free-trial' : ''}`} key={txn.id || index}>
                                    <div className="history-row">
                                        <span className="history-label">Pack:</span>
                                        <span className="history-value">
                                            {txn.isFreeTrial ? 'Free Trial' : `₹${txn.amount || '129'} ${txn.plan_name || 'Plan'}`}
                                        </span>
                                    </div>
                                    <div className="history-row">
                                        <span className="history-label">Credits:</span>
                                        <span className="history-value">{txn.credits || 15}</span>
                                    </div>
                                    <div className="history-row">
                                        <span className="history-label">Status:</span>
                                        <span 
                                            className={`history-badge ${
                                                txn.isFreeTrial 
                                                    ? ((user?.ai_credits_allowance === 0 || (user?.plan_name && !user.plan_name.includes('Free'))) ? 'error' : 'success')
                                                    : getStatusClass(txn.status)
                                            }`}
                                        >
                                            {txn.isFreeTrial 
                                                ? ((user?.ai_credits_allowance === 0 || (user?.plan_name && !user.plan_name.includes('Free'))) ? 'Used' : '✅ Active') 
                                                : getStatusText(txn.status)}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )
                    ) : (
                        usageHistory.length === 0 ? (
                            <div className="history-empty">
                                <FaHistory className="history-empty-icon" />
                                <div className="history-empty-text">No usage history yet.</div>
                            </div>
                        ) : (
                            usageHistory.map((usage) => (
                                <div className="history-card usage" key={usage.id}>
                                    <div className="usage-credits">
                                        <FaBolt className="usage-bolt" /> Used {usage.creditsUsed} credit
                                    </div>
                                    <div className="history-row">
                                        <span className="history-label">Feature:</span>
                                        <span className="history-value">{usage.feature}</span>
                                    </div>
                                    <div className="history-row">
                                        <span className="history-label">Time:</span>
                                        <span className="history-value time">{usage.time}</span>
                                    </div>
                                </div>
                            ))
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default PaymentHistoryModal;
