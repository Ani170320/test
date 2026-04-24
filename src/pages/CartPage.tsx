import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaArrowLeft, FaTimes, FaMinus, FaPlus, FaCreditCard } from 'react-icons/fa';
import '../css/CartPage.css';

const CartPage = () => {
  const navigate = useNavigate();

  // Mock Cart Data
  const [items, setItems] = useState([
    {
      id: 1,
      brand: "Amazon",
      offer: "Flat 10% off on all orders",
      price: 900,
      originalPrice: 1000,
      savings: 100,
      qty: 1,
      badges: ["HOT", "Best Seller"],
      logoLetter: "a"
    },
    {
      id: 2,
      brand: "Zomato",
      offer: "₹100 cashback on ₹299+",
      price: 400,
      originalPrice: 500,
      savings: 100,
      qty: 1,
      badges: ["TOP PICK"],
      logoLetter: "z"
    },
    {
      id: 3,
      brand: "Myntra",
      offer: "30% off on premium fashion",
      price: 1400,
      originalPrice: 2000,
      savings: 600,
      qty: 1,
      badges: ["NEW", "Trending"],
      logoLetter: "m"
    },
    {
      id: 4,
      brand: "Swiggy",
      offer: "₹75 off on gourmet orders",
      price: 225,
      originalPrice: 300,
      savings: 75,
      qty: 1,
      badges: ["EXCLUSIVE"],
      logoLetter: "s"
    }
  ]);

  const updateQty = (id: number, delta: number) => {
    setItems(items.map(item =>
      item.id === id ? { ...item, qty: Math.max(1, item.qty + delta) } : item
    ));
  };

  const removeItem = (id: number) => {
    setItems(items.filter(item => item.id !== id));
  };

  const totalQuantity = items.reduce((acc, item) => acc + item.qty, 0);
  const subtotal = items.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const totalSavings = items.reduce((acc, item) => acc + (item.savings * item.qty), 0);

  return (
    <div className="cart-page-wrapper">
      {/* Dynamic Header */}
      <header className="cart-page-header">
        <div className="back-header" onClick={() => navigate(-1)}>
          <button className="back-button">
            <FaArrowLeft />
          </button>
        </div>
      </header>

      <div className="cart-content-container">
        {/* Left Column: Items */}
        <section className="cart-items-list">
          {items.map(item => (
            <div className="cart-item-card" key={item.id}>
              <button className="item-remove-btn" onClick={() => removeItem(item.id)}>
                <FaTimes />
              </button>

              <div className="item-top-info">
                <div className="item-logo-box">
                  {item.logoLetter}
                </div>
                <div className="item-title-area">
                  <h3>{item.brand}</h3>
                  <p>{item.offer}</p>
                  <div className="badge-row">
                    {item.badges.map(b => (
                      <span key={b} className={`i-badge badge-${b.toLowerCase().substring(0, 3)}`}>
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="item-card-bottom">
                <div className="qty-control">
                  <button className="qty-btn" onClick={() => updateQty(item.id, -1)}><FaMinus size={10} /></button>
                  <span className="qty-val">{item.qty}</span>
                  <button className="qty-btn" onClick={() => updateQty(item.id, 1)}><FaPlus size={10} /></button>
                </div>

                <div className="item-price-block">
                  <div>
                    <span className="price-strike">₹{item.originalPrice * item.qty}</span>
                    <span className="price-save">Save ₹{item.savings * item.qty}</span>
                  </div>
                  <span className="price-main">₹{item.price * item.qty}</span>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Right Column: Summary */}
        <aside className="cart-summary-panel">
          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Subtotal ({totalQuantity} vouchers)</span>
            <strong>₹{subtotal}</strong>
          </div>

          <div className="summary-row">
            <span>Total Savings</span>
            <span className="savings-val">- ₹{totalSavings}</span>
          </div>

          <div className="total-vessel">
            <span>Total Amount</span>
            <h3>₹{subtotal}</h3>
          </div>

          <div className="wallet-box-small">
            <div className="wallet-info-mini">
              <p>HiSAVE Wallet Balance</p>
              <h4>₹1,240.00</h4>
            </div>
            <FaCreditCard color="#f97316" size={24} />
          </div>

          <div className="promo-vessel">
            <h5>🎉 Have a promo code?</h5>
            <div className="promo-input-group">
              <input type="text" placeholder="Enter code" />
              <button className="btn-promo-apply">Apply</button>
            </div>
          </div>

          <div className="summary-actions">
            <button className="btn-proceed">Proceed to Checkout</button>
            <Link to="/" className="btn-continue">Continue Shopping</Link>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CartPage;


