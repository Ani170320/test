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
        { label: "Total saved lifetime", value: "₹0" },
        { label: "Vouchers used", value: "0" },
        { label: "Saved this month", value: "₹0" },
        { label: "Brands shopped", value: "0" },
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
                <Oval visible={true} height="60" width="60" color="#f97316" />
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
                    <h5>HiSAVE Wallet Balance</h5>
                    <div className="wallet-balance">₹0.00</div>
                    <div className="wallet-savings-tip">Start saving with HiSAVE!</div>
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
                    {/* Live Vouchers (Mock + Real) */}
                    <VoucherItem 
                      brand="Amazon" 
                      offer="Flat 10% off on all orders" 
                      code="AMZNK10" 
                      logo="https://cdn.worldvectorlogo.com/logos/amazon-icon.svg"
                      badge="Hot"
                      onDeal={() => {
                        setSelectedVoucher({ brand: "Amazon", offer: "10% OFF", code: "AMZNK10", savings: "100" });
                        setIsCheckoutOpen(true);
                      }}
                      onAddToCart={() => {
                        addToCart({ brand: "Amazon", code: "AMZNK10" });
                        toast.success("Amazon voucher added to cart!");
                      }}
                    />
                    <VoucherItem 
                      brand="Zomato" 
                      offer="₹100 cashback on ₹299+" 
                      code="ZOM100" 
                      logo="https://cdn.worldvectorlogo.com/logos/zomato.svg"
                      badge="Top Pick"
                       onDeal={() => {
                        setSelectedVoucher({ brand: "Zomato", offer: "₹100 cashback", code: "ZOM100", savings: "100" });
                        setIsCheckoutOpen(true);
                      }}
                      onAddToCart={() => {
                        addToCart({ brand: "Zomato", code: "ZOM100" });
                        toast.success("Zomato voucher added to cart!");
                      }}
                    />
                    <VoucherItem 
                      brand="Myntra" 
                      offer="30% off on premium fashion" 
                      code="MYN30" 
                      logo="https://upload.wikimedia.org/wikipedia/commons/d/d5/Myntra_logo.png"
                      badge="New"
                       onDeal={() => {
                        setSelectedVoucher({ brand: "Myntra", offer: "30% OFF", code: "MYN30", savings: "450" });
                        setIsCheckoutOpen(true);
                      }}
                      onAddToCart={() => {
                        addToCart({ brand: "Myntra", code: "MYN30" });
                        toast.success("Myntra voucher added to cart!");
                      }}
                    />
                    <VoucherItem 
                      brand="Swiggy" 
                      offer="₹75 off on gourmet orders" 
                      code="SWG75" 
                      logo="https://cdn.worldvectorlogo.com/logos/swiggy-1.svg"
                      badge="Food"
                       onDeal={() => {
                        setSelectedVoucher({ brand: "Swiggy", offer: "₹75 OFF", code: "SWG75", savings: "75" });
                        setIsCheckoutOpen(true);
                      }}
                      onAddToCart={() => {
                        addToCart({ brand: "Swiggy", code: "SWG75" });
                        toast.success("Swiggy voucher added to cart!");
                      }}
                    />

                    {voucherList.length === 0 && !isLoading && (
                      <div className="empty-vouchers-hint" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                        No active vouchers found.
                      </div>
                    )}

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
                          addToCart(v);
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
                    <div className="empty-savings-hint" style={{ padding: '20px', color: '#94a3b8', fontSize: '14px' }}>
                      No recent savings history found.
                    </div>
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


