import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';
import '../css/CheckoutSidebar.css';

interface CheckoutSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  voucher?: {
    brand: string;
    offer: string;
    code: string;
    logo?: string;
    category?: string;
    savings?: string;
  };
}

const CheckoutSidebar: React.FC<CheckoutSidebarProps> = ({ isOpen, onClose, voucher }) => {
  if (!voucher) {
    voucher = {
      brand: "Amazon",
      offer: "10% OFF",
      code: "AMZN10",
      category: "Shopping · All categories",
      savings: "120"
    };
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            className="checkout-sidebar-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Sidebar */}
          <motion.div 
            className="checkout-sidebar"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
          >
            {/* Header */}
            <div className="checkout-header">
              <h2>Checkout voucher</h2>
              <button className="close-btn" onClick={onClose}>
                <FaTimes />
              </button>
            </div>

            {/* Body */}
            <div className="checkout-body">
              {/* Brand Header */}
              <div className="checkout-brand-info">
                <div className="brand-sq-logo">
                  {voucher.logo ? <img src={voucher.logo} alt={voucher.brand} /> : "AMZ"}
                </div>
                <div className="brand-details">
                  <h3>{voucher.brand}</h3>
                  <p>{voucher.category}</p>
                </div>
              </div>

              {/* Offer Display */}
              <div className="big-offer-card">
                <span className="offer-val">{voucher.offer}</span>
                <p className="offer-sub">Flat discount on all orders · No minimum</p>
              </div>

              {/* Code Box */}
              <div className="code-label">Your Voucher Code</div>
              <div className="voucher-code-box">
                <span className="v-code">{voucher.code}</span>
                <button className="btn-copy">Copy</button>
              </div>

              {/* Wallet Integration */}
              <div className="wallet-use-box">
                <div className="wallet-txt-info">
                  <span>Use HiSAVE wallet</span>
                  <strong>₹1,240 available</strong>
                </div>
                <div className="v-switch"></div>
              </div>

              {/* Terms */}
              <div className="terms-section">
                <h4>Terms</h4>
                <ul className="terms-list">
                  <li>Valid on all {voucher.brand} categories</li>
                  <li>No minimum order value</li>
                  <li>Max discount ₹500 per order</li>
                  <li>Expires midnight today</li>
                </ul>
              </div>
            </div>

            {/* Footer */}
            <div className="checkout-footer">
              <button className="btn-checkout-primary">
                Apply & Shop on {voucher.brand} →
              </button>
              <div className="savings-estimate">
                You'll save approx. ₹{voucher.savings} on this order
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CheckoutSidebar;


