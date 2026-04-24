import React from 'react';
import { useAuth } from '../context/AuthContext';
import { FaReceipt } from 'react-icons/fa';
import { ColorRing } from 'react-loader-spinner';
import '../css/PaymentHistory.css';

interface PaymentHistoryModalProps {
    onClose: () => void;
    initialHistory?: Transaction[];
    isDataLoading?: boolean;
}

interface Transaction {
    id?: string;
    subscr_id?: number;
    date?: string;
    subscription_date?: string;
    plan_name?: string;
    pack?: string;
    amount?: number;
    subscription_amt?: number;
    credits?: number;
    credits_remaining?: number;
    status: string;
    isFreeTrial?: boolean;
}


const TransactionCard: React.FC<{ txn: Transaction, index: number, user: any, getStatusClass: any, getStatusText: any, formatDateTime: any }> = React.memo(({ 
    txn, index, user, getStatusClass, getStatusText, formatDateTime 
}) => (
    <div className={`history-card ${txn.isFreeTrial ? 'free-trial' : ''}`} key={txn.id || txn.subscr_id || index}>
        <div className="history-row">
            <span className="history-label">Pack:</span>
            <span className="history-value">
                {txn.isFreeTrial ? 'Free Trial' : (txn.pack || `₹${txn.amount || txn.subscription_amt || '129'} ${txn.plan_name || 'Plan'}`)}
            </span>
        </div>
        <div className="history-row">
            <span className="history-label">Date:</span>
            <span className="history-value">
                {formatDateTime(txn.date || txn.subscription_date)}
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
                        ? ((user?.ai_credits_remaining === 0 || (user?.plan_name && !user.plan_name.includes('Free'))) ? 'txn-error' : 'txn-success')
                        : getStatusClass(txn.status)
                }`}
            >
                {txn.isFreeTrial 
                    ? ((user?.ai_credits_remaining === 0 || (user?.plan_name && !user.plan_name.includes('Free'))) ? 'Used' : '✅ Active') 
                    : getStatusText(txn.status)}
            </span>
        </div>
    </div>
));

const PaymentHistoryModal: React.FC<PaymentHistoryModalProps> = ({ 
    onClose, 
    initialHistory = [], 
    isDataLoading = false 
}) => {
    const { user } = useAuth();
    const [filterStatus, setFilterStatus] = React.useState<string>('ALL');
    
    // 🚀 Performance: Memoize the processing of adding the Free Trial activation
    const history = React.useMemo(() => {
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
    }, [initialHistory]);

    // 🚀 Performance: Memoize the filtering logic
    const filteredHistory = React.useMemo(() => {
        return history.filter(txn => {
            if (filterStatus === 'ALL') return true;
            const status = txn.status?.toUpperCase() || '';
            if (filterStatus === 'SUCCESS') return status === 'SUCCESS';
            if (filterStatus === 'FAILED') return status === 'FAILED' || status === 'FAILURE';
            if (filterStatus === 'PROCESSING') return status === 'PROCESSING' || status === 'PENDING';
            return true;
        });
    }, [history, filterStatus]);

    const getStatusClass = React.useCallback((status: string) => {
        switch (status?.toUpperCase()) {
            case 'SUCCESS': return 'txn-success';
            case 'FAILED':
            case 'FAILURE': return 'txn-error';
            case 'PROCESSING':
            case 'PENDING': return 'txn-processing';
            default: return '';
        }
    }, []);

    const getStatusText = React.useCallback((status: string) => {
        switch (status?.toUpperCase()) {
            case 'SUCCESS': return 'Success';
            case 'FAILED':
            case 'FAILURE': return 'Failed';
            case 'PROCESSING':
            case 'PENDING': return 'Processing';
            default: return status;
        }
    }, []);

    const formatDateTime = React.useCallback((dateStr?: string) => {
        if (!dateStr || dateStr === '---') return '---';
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return dateStr;
            return date.toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            });
        } catch {
            return dateStr;
        }
    }, []);

    return (
        <div className="history-modal-overlay">
            <div className="history-modal-card">
                <div className="history-modal-header">
                    <h2 className="history-modal-title">Account Activity</h2>
                    <button className="history-close-btn" onClick={onClose}>&times;</button>
                </div>

                <div className="history-tabs">
                    {['ALL', 'SUCCESS', 'PROCESSING', 'FAILED'].map((status) => (
                        <button 
                            key={status}
                            className={`history-tab ${filterStatus === status ? `active tab-${status.toLowerCase()}` : ''}`}
                            onClick={() => setFilterStatus(status)}
                        >
                            {status === 'ALL' ? 'All' : status.charAt(0) + status.slice(1).toLowerCase()}
                        </button>
                    ))}
                </div>


                <div className="history-list-container custom-scrollbar">
                    {isDataLoading ? (
                        <div className="history-loading-wrapper">
                            <ColorRing
                                visible={true}
                                height="50"
                                width="50"
                                ariaLabel="color-ring-loading"
                                colors={['#f97316', '#f97316', '#60a5fa', '#93c5fd', '#bfdbfe']}
                            />
                        </div>
                    ) : filteredHistory.length === 0 ? (
                        <div className="history-empty">
                            <FaReceipt className="history-empty-icon" />
                            <div className="history-empty-text">
                                {filterStatus === 'ALL' ? 'No purchase history yet.' : `No ${filterStatus.toLowerCase()} transactions found.`}
                            </div>
                        </div>
                    ) : (
                        filteredHistory.map((txn, index) => (
                            <TransactionCard 
                                key={txn.id || txn.subscr_id || index}
                                txn={txn}
                                index={index}
                                user={user}
                                getStatusClass={getStatusClass}
                                getStatusText={getStatusText}
                                formatDateTime={formatDateTime}
                            />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default React.memo(PaymentHistoryModal);


