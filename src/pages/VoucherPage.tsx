import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { 
  FaTags, FaUtensils, FaTshirt, FaPlane, FaLaptop, FaShoppingBasket, 
  FaWallet, FaHistory, FaHeart, FaChevronRight, FaPlus, FaChevronLeft
} from "react-icons/fa";

import { HiSparkles } from "react-icons/hi2";
import { Oval } from 'react-loader-spinner';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { useAuth } from "../context/AuthContext";
import HomeService from '../services/HomeService';
import CheckoutSidebar from "../components/CheckoutSidebar";
import { useCart } from "../context/CartContext";
import '../css/VoucherPage.css';



const VoucherPage = () => {
    const [voucherList, setVoucherList] = useState([]);
    const [isLoading, setLoading] = useState(false);
    const [activeCategory, setActiveCategory] = useState("All Vouchers");
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [selectedVoucher, setSelectedVoucher] = useState<any>(null);
    const navigate = useNavigate();
    const { addToCart, cartCount } = useCart();


    const { uid } = useAuth(); 

    useEffect(() => {    
        window.scrollTo(0, 0);
        if (!uid) {
            navigate('/');
            return;
        }
        fetchDenominations();
    }, [uid]);

    const fetchDenominations = async () => {
        if (!uid) return;
        try {
            setLoading(true);
            const payload = { uid };
            const result = await HomeService.getUserVoucher(payload);
            setVoucherList(result || []);
        } catch (error) {
            console.error('Error fetching user vouchers:', error);
            toast.error("Failed to load vouchers.");
        } finally {
            setLoading(false);
        }
    };

    const categories = [
        { name: "All Vouchers", icon: <FaTags />, badge: "NEW" },
        { name: "Food & Dining", icon: <FaUtensils /> },
        { name: "Fashion", icon: <FaTshirt /> },
        { name: "Travel", icon: <FaPlane /> },
        { name: "Beauty", icon: <HiSparkles /> },
        { name: "Electronics", icon: <FaLaptop /> },
        { name: "Grocery", icon: <FaShoppingBasket /> },
    ];

    const accountLinks = [
        { name: "My Wallet", icon: <FaWallet /> },
        { name: "History", icon: <FaHistory /> },
        { name: "Saved", icon: <FaHeart /> },
    ];

    const stats = [
        { label: "Total saved lifetime", value: "₹3,820" },
        { label: "Vouchers used", value: "47" },
        { label: "Saved this month", value: "₹480" },
        { label: "Brands shopped", value: "12" },
    ];

    return (
        <div className="voucher-dashboard-layout">
          {/* Sidebar */}
          <aside className="v-sidebar">
            <div className="back-nav-container" onClick={() => navigate('/')}>
               <FaChevronLeft className="back-icon" />
               <span>Back to Home</span>
            </div>

            <div className="sidebar-section">

              <h4>Browse</h4>
              {categories.map(cat => (
                <div 
                  key={cat.name} 
                  className={`nav-item ${activeCategory === cat.name ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat.name)}
                >
                  <span className="nav-icon">{cat.icon}</span>
                  {cat.name}
                  {cat.badge && <span className="badge-new">{cat.badge}</span>}
                </div>
              ))}
            </div>

            <div className="sidebar-section">
              <h4>Account</h4>
              {accountLinks.map(link => (
                <div key={link.name} className="nav-item">
                  <span className="nav-icon">{link.icon}</span>
                  {link.name}
                </div>
              ))}
            </div>
          </aside>

          {/* Main Content */}
          <main className="v-main-content">
            {isLoading ? (
              <div className="loading-container" style={{ display: 'flex', justifyContent: 'center', padding: '100px' }}>
                <Oval visible={true} height="60" width="60" color="#1D87C9" />
              </div>
            ) : (
              <>
                {/* Floating Cart Trigger */}
                <div className="floating-cart-trigger" onClick={() => navigate('/cart')}>
                  <div className="cart-icon-wrapper">

                    <FaWallet />
                    {cartCount > 0 && <span className="trigger-badge">{cartCount}</span>}
                  </div>
                  <span className="trigger-text">Open Cart</span>
                </div>

                {/* Wallet Balance Card */}
                <section className="v-wallet-card">
                  <div className="wallet-info">
                    <h5>HiSave Wallet Balance</h5>
                    <div className="wallet-balance">₹1,240.00</div>
                    <div className="wallet-savings-tip">+₹240 added this week from voucher savings</div>
                  </div>
                  <div className="wallet-actions">
                    <button className="v-btn btn-add">Add Money</button>
                    <button className="v-btn btn-redeem">Redeem</button>
                  </div>
                </section>

                {/* Stats Row */}
                <section className="v-stats-row">
                  {stats.map(s => (
                    <div className="stat-card" key={s.label}>
                      <span className="stat-val">{s.value}</span>
                      <span className="stat-label">{s.label}</span>
                    </div>
                  ))}
                </section>

                {/* Live Vouchers Section */}
                <section className="v-vouchers-section">
                  <div className="v-section-header">
                    <h3>Live vouchers</h3>
                    <a href="#" className="btn-see-all">See all <FaChevronRight size={10} /></a>
                  </div>

                  <div className="v-grid">
                    {/* Mock Vouchers for Visual parity */}
                    <VoucherItem 
                      brand="Amazon" 
                      offer="Flat 10% off on all orders" 
                      code="AMZNK10" 
                      logo="https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg"
                      badge="Hot"
                      onDeal={() => {
                        setSelectedVoucher({ brand: "Amazon", offer: "10% OFF", code: "AMZNK10" });
                        setIsCheckoutOpen(true);
                      }}
                      onAddToCart={() => {
                        addToCart();
                        toast.success("Amazon voucher added to cart!");
                      }}
                    />
                    <VoucherItem 
                      brand="Zomato" 
                      offer="₹100 cashback on ₹299+" 
                      code="ZOM100" 
                      logo="https://upload.wikimedia.org/wikipedia/commons/b/bd/Zomato_Logo.svg"
                      badge="Top Pick"
                       onDeal={() => {
                        setSelectedVoucher({ brand: "Zomato", offer: "₹100 cashback", code: "ZOM100" });
                        setIsCheckoutOpen(true);
                      }}
                      onAddToCart={() => {
                        addToCart();
                        toast.success("Zomato voucher added to cart!");
                      }}
                    />
                    <VoucherItem 
                      brand="Myntra" 
                      offer="30% off on fashion" 
                      code="MYN30" 
                      logo="https://upload.wikimedia.org/wikipedia/commons/b/bc/Myntra_Logo.png"
                      badge="New"
                       onDeal={() => {
                        setSelectedVoucher({ brand: "Myntra", offer: "30% OFF", code: "MYN30" });
                        setIsCheckoutOpen(true);
                      }}
                      onAddToCart={() => {
                        addToCart();
                        toast.success("Myntra voucher added to cart!");
                      }}
                    />
                    <VoucherItem 
                      brand="EaseMyTrip" 
                      offer="₹500 off on flights" 
                      code="EMT500" 
                      logo="https://upload.wikimedia.org/wikipedia/commons/e/e8/EaseMyTrip_Logo.png"
                      badge="Travel"
                       onDeal={() => {
                        setSelectedVoucher({ brand: "EaseMyTrip", offer: "₹500 OFF", code: "EMT500" });
                        setIsCheckoutOpen(true);
                      }}
                      onAddToCart={() => {
                        addToCart();
                        toast.success("EaseMyTrip voucher added to cart!");
                      }}
                    />

                    {/* Render Real User Vouchers if any */}
                    {voucherList.map((v: any, i: number) => (
                      <VoucherItem 
                        key={i}
                        brand={v.brand_name} 
                        offer={`Sold Price: ₹${v.sold_price}`} 
                        code={v.voucher_ref}
                        logo="/assets/voucher.png"
                         onDeal={() => {
                          setSelectedVoucher({ brand: v.brand_name, offer: `₹${v.sold_price} Voucher`, code: v.voucher_ref });
                          setIsCheckoutOpen(true);
                        }}
                        onAddToCart={() => {
                          addToCart();
                          toast.success(`${v.brand_name} voucher added to cart!`);
                        }}
                      />
                    ))}
                  </div>
                </section>



                {/* Recent Savings */}
                <section className="v-recent-savings">
                  <div className="v-section-header">
                    <h3>Recent savings</h3>
                    <a href="#" className="btn-see-all">View all <FaChevronRight size={10} /></a>
                  </div>
                  <div className="v-savings-list">
                    <SavingsItem brand="Amazon" code="AMZN10" date="Today, 2:14 PM" amount="120" />
                    <SavingsItem brand="Zomato" code="ZOM100" date="Yesterday, 7:45 PM" amount="100" />
                    <SavingsItem brand="Myntra" code="MYN30" date="Apr 18, 11:22 AM" amount="450" />
                  </div>
                </section>
              </>
            )}
          </main>
          
          <CheckoutSidebar 
            isOpen={isCheckoutOpen} 
            onClose={() => setIsCheckoutOpen(false)} 
            voucher={selectedVoucher}
          />



        </div>
    );
};

const VoucherItem = ({ brand, offer, code, logo, badge, onDeal, onAddToCart }: any) => (
  <div className="v-item-card">
    <div className="card-top">
      <img src={logo} alt={brand} className="v-item-logo" />
      {badge && <span className={`v-badge ${badge.toLowerCase().replace(' ', '-')}`}>{badge}</span>}
    </div>
    <div className="v-item-info">
      <h4>{brand}</h4>
      <p>{offer}</p>
    </div>
    <div className="card-footer">
      <button className="btn-deal" onClick={onDeal}>Grab Deal</button>
      <button className="btn-add-cart" onClick={onAddToCart}>+ Cart</button>
    </div>
  </div>
);



const SavingsItem = ({ brand, code, date, amount }: any) => (
  <div className="savings-item">
    <div className="sav-left">
      <div className="sav-brand-icon">🛍️</div>
      <div className="sav-info">
        <h5>{brand} - {code}</h5>
        <p>{date}</p>
      </div>
    </div>
    <div className="sav-amount">+₹{amount} saved</div>
  </div>
);

export default VoucherPage;
