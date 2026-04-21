import React, { useEffect, useRef, useState } from 'react';

import type { CustomArrowProps } from 'react-slick';
import { Oval } from 'react-loader-spinner';
import HomeService from '../services/HomeService';
import { useAuth } from '../context/AuthContext';
import Slider from 'react-slick';
import '../css/HomePage.css';

import OfferList from '../components/OfferList';
import SearchList from '../components/SearchList'

import { useSearch } from '../context/SearchContext';

import { FaRegClock } from 'react-icons/fa';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useMotionValue, useTransform, animate, useInView } from 'framer-motion';


interface CategoryItem {
  icon: string;
  name: string;
}



interface HomepageOffer {
  offerId: any;
  merchantName: string;
  shortTitle: string;
  offerImageLink: string;
  redemptionLink: string;
  expiryTime?: string;
  isExpiring?: boolean;
  sourceImageLink?: string;
  source?: string;
  title?: string;
  summary?: string;
  [key: string]: any;
}

const draw = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: (i: number) => {
    const delay = i * 0.3;
    return {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { delay, type: "spring", duration: 1.5, bounce: 0 },
        opacity: { delay, duration: 0.01 },
      },
    };
  },
};

const PathDrawing = () => (
  <motion.svg
    width="100%"
    height="100%"
    viewBox="0 0 800 800"
    initial="hidden"
    animate="visible"
    className="background-drawing-svg"
  >
    {/* HiSave AI Stylized Text Path (Simplified) */}
    <motion.text
      x="50%" y="50%"
      textAnchor="middle"
      fontSize="100"
      fontWeight="900"
      stroke="#00ffff"
      strokeWidth="2.5"
      fill="rgba(0, 255, 255, 0.05)"
      variants={draw}
      custom={1}
      className="hisave-ai-drawing-text"
    >
      HiSAVE AI
    </motion.text>

    {/* Brand Logo Highlights */}
    <g transform="translate(100, 100) scale(0.8)">
       <motion.circle cx="50" cy="50" r="60" stroke="#1a1f71" strokeWidth="2" fill="none" variants={draw} custom={2} />
       <motion.image href="/assets/Visa_Logo.png" x="10" y="25" width="80" height="50" initial={{ opacity: 0 }} animate={{ opacity: 0.4 }} transition={{ delay: 1 }} />
    </g>

    <g transform="translate(600, 150) scale(0.8)">
       <motion.circle cx="50" cy="50" r="60" stroke="#eb5a1e" strokeWidth="2" fill="none" variants={draw} custom={3} />
       <motion.image href="/assets/Rupay_Logo.png" x="10" y="25" width="80" height="50" initial={{ opacity: 0 }} animate={{ opacity: 0.4 }} transition={{ delay: 1.5 }} />
    </g>

    <g transform="translate(150, 600) scale(0.8)">
       <motion.circle cx="50" cy="50" r="60" stroke="#ff5f00" strokeWidth="2" fill="none" variants={draw} custom={4} />
       <motion.image href="/assets/Mastercard_Logo.png" x="10" y="25" width="80" height="50" initial={{ opacity: 0 }} animate={{ opacity: 0.4 }} transition={{ delay: 2 }} />
    </g>

    <g transform="translate(600, 600) scale(0.8)">
       <motion.rect width="120" height="120" rx="20" stroke="#FFD700" strokeWidth="2" fill="none" variants={draw} custom={5} />
       <motion.text x="60" y="75" textAnchor="middle" fill="#FFD700" fontSize="24" fontWeight="bold" initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} transition={{ delay: 2.2 }}>SAVINGS</motion.text>
    </g>
  </motion.svg>
);




const AnimatedPrice = ({ from, to, delay }: { from: number, to: number, delay: number }) => {
  const [val, setVal] = useState(from);
  const nodeRef = useRef(null);
  const isInView = useInView(nodeRef, { once: true });

  useEffect(() => {
    if (isInView) {
      const controls = animate(from, to, {
        duration: 2,
        delay: delay,
        onUpdate: (latest) => setVal(Math.round(latest))
      });
      return () => controls.stop();
    }
  }, [from, to, delay, isInView]);

  return <span ref={nodeRef}>₹{val.toLocaleString()}</span>;
};

const VoucherHeroSection = ({ onClaim }: { onClaim: () => void }) => {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const sequence = [
      { step: 1, duration: 1000 }, // Shop
      { step: 2, duration: 800 },  // Arrow 1
      { step: 3, duration: 1500 }, // Finds
      { step: 4, duration: 800 },  // Arrow 2
      { step: 5, duration: 1500 }, // Applied
      { step: 0, duration: 1000 }, // Reset
    ];

    let current = 0;
    const run = () => {
      setActiveStep(sequence[current].step);
      const timer = setTimeout(() => {
        current = (current + 1) % sequence.length;
        run();
      }, sequence[current].duration);
      return timer;
    };

    const timer = run();
    return () => clearTimeout(timer);
  }, []);


  const marqueeItems = [
    { name: 'Flipkart', code: 'FLK15', icon: 'https://cdn.worldvectorlogo.com/logos/flipkart.svg' },
    { name: 'Swiggy', code: 'SWG75', icon: 'https://cdn.worldvectorlogo.com/logos/swiggy-1.svg' },
    { name: 'Amazon', code: 'AMZN10', icon: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg' },
    { name: 'Zomato', code: 'ZOM100', icon: 'https://upload.wikimedia.org/wikipedia/commons/b/bd/Zomato_Logo.svg' },
    { name: 'Myntra', code: 'MYN30', icon: 'https://upload.wikimedia.org/wikipedia/commons/b/bc/Myntra_Logo.png' },
    { name: 'Ajio', code: 'AJIO20', icon: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/AJIO_Logo.svg' },
  ];

  return (
    <div className="new-voucher-banner-wrapper">
      <div className="banner-mesh-bg"></div>
      
      <div className="banner-content-grid">
        {/* Left Side: Content */}
        <div className="banner-text-content">
          <motion.div 
            className="banner-premium-tag"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.2, 1], opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.2 }}
          >
             <span className="tag-sparkle">✨</span>
             Most Loved Savings Platform
          </motion.div>
          
          <h1 className="banner-hero-heading" style={{ overflow: 'hidden' }}>
            {["Unlock the Best", "Vouchers"].map((line, i) => (
              <div key={i} style={{ overflow: 'hidden' }}>
                <motion.div
                  initial={{ y: 50 }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.4 + (i * 0.1), ease: [0.33, 1, 0.68, 1] }}
                >
                  {line}
                </motion.div>
              </div>
            ))}
            <div style={{ overflow: 'hidden' }}>
              <motion.div
                initial={{ y: 50 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, delay: 0.6, ease: [0.33, 1, 0.68, 1] }}
              >
                <span className="text-highlight">Instantly</span>
              </motion.div>
            </div>
          </h1>

          <motion.p 
            className="banner-hero-subtext"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            Stop searching for coupon codes. HiSave instantly finds and applies the best vouchers across 500+ brands so you never pay full price again.
          </motion.p>
          
          <motion.div 
            className="banner-cta-group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
          >
            <button className="btn-get-vouchers" onClick={onClaim}>
              Get Started 
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </motion.div>


        </div>

        {/* Right Side: Visuals */}
        <motion.div 
          className="banner-visual-content"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1 }}
        >
          <div className="process-infographic-container">
            {/* 3 Step Flow */}
            <div className="flow-steps-vessel">
              <div className={`flow-step ${activeStep >= 1 ? 'active-step' : ''}`}>
                <div className="flow-icon">🛒</div>
                <div className="flow-txt">Shop</div>
              </div>
              
              <div className={`flow-divider ${activeStep >= 2 ? 'active-arrow' : ''}`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <motion.path 
                    d="M5 12h14m0 0l-7-7m7 7l-7 7" 
                    initial={{ pathLength: 0 }} 
                    animate={{ pathLength: activeStep >= 2 ? 1 : 0 }} 
                    transition={{ duration: 0.6 }}
                  />
                </svg>
              </div>

              <div className={`flow-step ${activeStep >= 3 ? 'active-step' : ''}`}>
                <div className="flow-icon sparkle-anim">
                  {activeStep === 3 && <div className="pulse-ring"></div>}
                  ✨
                </div>
                <div className="flow-txt">HiSave Finds Best Voucher</div>
              </div>
              
              <div className={`flow-divider ${activeStep >= 4 ? 'active-arrow' : ''}`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <motion.path 
                    d="M5 12h14m0 0l-7-7m7 7l-7 7" 
                    initial={{ pathLength: 0 }} 
                    animate={{ pathLength: activeStep >= 4 ? 1 : 0 }} 
                    transition={{ duration: 0.6 }}
                  />
                </svg>
              </div>

              <div className={`flow-step ${activeStep >= 5 ? 'active-step' : ''}`}>
                <div className={`flow-icon ${activeStep === 5 ? 'money-bag-active' : ''}`}>
                  💰
                </div>
                <div className="flow-txt">Savings Applied </div>
              </div>
            </div>


            {/* Before/After Card */}
            <div className="value-comparison-card">
              <motion.div className="comp-label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2 }}>
                Real-time Result:
              </motion.div>
              <div className="comp-row">
                <motion.div 
                  className="price-tag price-before"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 2.4 }}
                >
                  <span className="p-label">Before</span>
                  <span className="p-amt">₹1,200</span>
                </motion.div>

                <motion.div 
                  className="price-indicator-arrow"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 2.7 }}
                >
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#1D87C9" strokeWidth="3">
                    <path d="M5 12h14m0 0l-7-7m7 7l-7 7" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </motion.div>

                <motion.div 
                  className="price-tag price-after"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 3.0 }}
                >
                  <span className="p-label">After HiSave</span>
                  <span className="p-amt">
                    <AnimatedPrice from={1200} to={960} delay={3.5} />
                  </span>
                </motion.div>
              </div>

              <motion.div 
                className="instant-savings-badge"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', delay: 5.5 }}
              >
                 <motion.span 
                   className="plus-icon"
                   animate={{ scale: [1, 1.4, 1] }}
                   transition={{ repeat: Infinity, duration: 2 }}
                 >
                   ✓
                 </motion.span> 
                 ₹240 Saved Instantly
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Sub-Marquee */}
      <motion.div 
        className="banner-marquee-strip"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 6 }}
      >
        <div className="marquee-strip-content">
          {[...marqueeItems, ...marqueeItems].map((item, i) => (
            <div key={i} className="strip-item">
              <img src={item.icon} alt={item.name} />
              <span>{item.name}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};


const FlashNextArrow = (props: any) => {
  const { onClick } = props;
  return (
    <div
      style={{ 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center", 
        position: "absolute",
        top: "50%",
        right: "-40px", 
        transform: "translateY(-50%)",
        background: "none", 
        zIndex: 10, 
        cursor: "pointer"
      }}
      onClick={onClick}
    >
      <FiChevronRight style={{ color: '#94a3b8', fontSize: '38px', strokeWidth: '1.2px' }} />
    </div>
  );
};

const FlashPrevArrow = (props: any) => {
  const { onClick } = props;
  return (
    <div
      style={{ 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center", 
        position: "absolute",
        top: "50%",
        left: "-40px", 
        transform: "translateY(-50%)",
        background: "none", 
        zIndex: 10,
        cursor: "pointer"
      }}
      onClick={onClick}
    >
      <FiChevronLeft style={{ color: '#94a3b8', fontSize: '38px', strokeWidth: '1.2px' }} />
    </div>
  );
};

const CatNextArrow = (props: CustomArrowProps) => {
  const { onClick } = props;
  return (
    <button className="cat-arrow cat-arrow-next" onClick={onClick}>
      <FiChevronRight />
    </button>
  );
};

const CatPrevArrow = (props: CustomArrowProps) => {
  const { onClick } = props;
  return (
    <button className="cat-arrow cat-arrow-prev" onClick={onClick}>
      <FiChevronLeft />
    </button>
  );
};

interface HomeProps {
  onShowMyCards?: () => void;
  onAiClick?: () => void;
  onPromptAuth?: () => void;
}

const getSeededFlashDeals = (allOffers: HomepageOffer[]) => {
  if (!allOffers || allOffers.length === 0) return { deals: [], remaining: [] };
  
  const todayString = new Date().toISOString().split('T')[0];
  const dateSeed = todayString.split('-').reduce((acc, val) => acc + parseInt(val), 0);

  // 0. EXCLUDE all network-specific offers from these sections
  const networks = ['visa', 'mastercard', 'rupay'];
  const nonNetworkOffers = allOffers.filter(o => {
    const mName = String(o.merchantName || '').toLowerCase();
    const title = String(o.title || '').toLowerCase();
    const netTag = String(o.netName || '').toLowerCase();
    
    return !networks.some(net => 
      mName.includes(net) || title.includes(net) || netTag.includes(net)
    );
  });

  // 1. Separate Top Brands from General
  const topBrands = nonNetworkOffers.filter(o => o.isTopBrand);
  const others = nonNetworkOffers.filter(o => !o.isTopBrand);

  const seededShuffle = (list: any[], multiplier: number) => 
    [...list].sort((a, b) => {
      const valA = (dateSeed * multiplier + parseInt(String(a.offerId).replace(/\D/g, '').slice(-5) || "0")) % 1000;
      const valB = (dateSeed * multiplier + parseInt(String(b.offerId).replace(/\D/g, '').slice(-5) || "0")) % 1000;
      return (Math.sin(valA) - Math.sin(valB));
    });

  const sortedTop = seededShuffle(topBrands, 13);
  const sortedOthers = seededShuffle(others, 7);

  // 2. Take exactly 6 for "Top Offers"
  const deals = sortedTop.slice(0, 6);
  
  // 3. Take up to 28 for "More Trending" (excluding those already in deals)
  const dealsIds = new Set(deals.map(o => String(o.id || o.offerId)));
  const remaining = [
    ...sortedTop.slice(6),
    ...sortedOthers
  ].filter(o => !dealsIds.has(String(o.id || o.offerId))).slice(0, 28);

  return { deals, remaining };
};

const CURATED_FALLBACKS = [
  { id: 'visa-1', network: 'Visa', title: 'Visa Global Travel', deal: 'Up to 30% Off International Stays', desc: 'Unlock elite savings on gourmet experiences and luxury hotels.', logo: '/assets/Visa_Logo.png', color: '#1a1f71', tag: 'PREMIUM', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=1000', redemptionLink: 'https://www.visa.co.in/en_in/visa-offers-and-perks/', endDate: new Date(Date.now() + 86400000 * 30).toISOString() },
  { id: 'visa-2', network: 'Visa', title: 'Visa Signature Shopping', deal: 'Flat 10% Off Luxury Brands', desc: 'Secure the best airfare deals and high-end fashion for your next trip.', logo: '/assets/Visa_Logo.png', color: '#1a1f71', tag: 'TRAVEL', image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&q=80&w=1000', redemptionLink: 'https://www.visa.co.in/en_in/visa-offers-and-perks/', endDate: new Date(Date.now() + 86400000 * 14).toISOString() },
  { id: 'mc-1', network: 'Mastercard', title: 'Mastercard Flight Perks', deal: 'Global Airline Privileges', desc: 'Enjoy exclusive flight booking benefits and 24/7 concierge assistance.', logo: '/assets/Mastercard_Logo.png', color: '#ff5f00', tag: 'ELITE', image: 'https://images.unsplash.com/photo-1436491865332-7a61a109c05d?auto=format&fit=crop&q=80&w=1000', redemptionLink: 'https://travel.mastercard.com/', endDate: new Date(Date.now() + 86400000 * 20).toISOString() },
  { id: 'mc-2', network: 'Mastercard', title: 'Mastercard World Elite Dining', deal: 'Complimentary Dessert & Perks', desc: 'Dine at the world\'s finest restaurants with exclusive Mastercard perks.', logo: '/assets/Mastercard_Logo.png', color: '#ff5f00', tag: 'LIFESTYLE', image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1000', redemptionLink: 'https://mcom.mastercard.com/content/mc/offer-exchange/priceless-specials/en_in/india.html', endDate: new Date(Date.now() + 86400000 * 10).toISOString() },
  { id: 'rupay-1', network: 'Rupay', title: 'Rupay Select Rewards', deal: 'Flat ₹2000 Cashback', desc: 'Exclusive cashback on all your major card spends.', logo: '/assets/Rupay_Logo.png', color: '#ea5a1e', tag: 'CASHBACK', image: 'https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&q=80&w=1000', redemptionLink: 'https://www.rupay.co.in/rupay-offers', endDate: new Date(Date.now() + 86400000 * 45).toISOString() },
  { id: 'rupay-2', network: 'Rupay', title: 'Rupay Platinum Deals', deal: '30% Off Grocery Splurge', desc: 'Making every daily essential a deal worth choosing.', logo: '/assets/Rupay_Logo.png', color: '#ea5a1e', tag: 'REWARDS', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1000', redemptionLink: 'https://www.rupay.co.in/rupay-offers', endDate: new Date(Date.now() + 86400000 * 7).toISOString() }
];

const CardNetworkHighlights = () => (
  <div className="card-network-highlight">
    <span className="network-label">Works with:</span>
    <div className="network-icons-wrap">
       <div className="network-item v-float">
          <img src="/assets/Visa_Logo.png" alt="Visa" />
       </div>
       <div className="network-item m-float">
          <img src="/assets/Mastercard_Logo.png" alt="Mastercard" />
       </div>
       <div className="network-item r-float">
          <img src="/assets/Rupay_Logo.png" alt="Rupay" />
       </div>
    </div>
  </div>
);

const Home: React.FC<HomeProps> = ({ onShowMyCards, onAiClick, onPromptAuth }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.2 } }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } }
  };
  const { user, uid } = useAuth();
  const [isLoading, setLoading] = useState(false);
  const [categories, setCategories] = useState<CategoryItem[]>(() => {
    try {
      const cached = localStorage.getItem('homepage_categories');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Failed to parse cached categories", e);
    }
    return [
      { name: 'Visa', icon: '/assets/Visa_Logo.png' },
      { name: 'Mastercard', icon: '/assets/Mastercard_Logo.png' },
      { name: 'Rupay', icon: '/assets/Rupay_Logo.png' }
    ];
  });
  const sliderRef = useRef<Slider | null>(null);
  const trendingRef = useRef<HTMLDivElement | null>(null); // ✅ Ref for scrolling

  const [offers, setOffers] = useState<HomepageOffer[]>(() => {
    try {
      const cached = localStorage.getItem('offers_with_expiry');
      if (cached) {
        const parsed = JSON.parse(cached);
        const { remaining } = getSeededFlashDeals(parsed);
        return remaining;
      }
    } catch (e) { }
    return [];
  });

  const [flashDeals, setFlashDeals] = useState<HomepageOffer[]>(() => {
    try {
      const cached = localStorage.getItem('offers_with_expiry');
      if (cached) {
        const parsed = JSON.parse(cached);
        const { deals } = getSeededFlashDeals(parsed);
        return deals;
      }
    } catch (e) { }
    return [];
  });

  const [networkFlashDeals, setNetworkFlashDeals] = useState<any[]>(() => {
    try {
      const cached = localStorage.getItem('network_hot_deals');
      return cached ? JSON.parse(cached) : [];
    } catch (e) {
      return [];
    }
  });

  const [showPremiumAnimation, setShowPremiumAnimation] = useState(false);
  let navigate = useNavigate();

  const { searchTerm, showSearchResults, setShowSearchResults, setSearchTerm } = useSearch() as any;

  const [tick, setTick] = useState(0);
  const [timeLeft, setTimeLeft] = useState("");

  const creditsRemaining = user?.ai_credits_remaining ?? 0;
  const isPaidUser = !!(user?.plan_name && user.plan_name !== 'Free Trial Plan');
  const canAccessPremium = isPaidUser || creditsRemaining > 0;


  useEffect(() => {
    fetchCategory();
    fetchVouchers();

    // Reset search results if navigating back to Home with an empty search term
    if (!searchTerm.trim()) {
      setShowSearchResults(false);
    }

    const interval = setInterval(() => {
      setTick(t => t + 1);
    }, 1000);

    // Initial resize trigger - increased delay for mobile robustness
    setTimeout(() => {
      window.dispatchEvent(new Event("resize"));
    }, 500);

    return () => clearInterval(interval);
  }, []);

  // Update countdown for Flash Deals reset (midnight)
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setHours(24, 0, 0, 0);
      const diff = tomorrow.getTime() - now.getTime();

      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
    };
    updateCountdown();
  }, [tick]);


  useEffect(() => {
    const now = new Date().getTime();

    // 1. Identify offers that just expired but aren't marked as expiring yet
    const justExpired = offers.filter(o =>
      !o.isExpiring && o.expiryTime && new Date(o.expiryTime).getTime() <= now
    );

    if (justExpired.length > 0) {
      // Mark them as expiring to trigger CSS animation
      setOffers(prev => prev.map(o =>
        (o.expiryTime && new Date(o.expiryTime).getTime() <= now)
          ? { ...o, isExpiring: true }
          : o
      ));

      // Wait for animation (600ms) then remove
      setTimeout(() => {
        setOffers(prev => {
          const active = prev.filter(o => !o.isExpiring && (!o.expiryTime || new Date(o.expiryTime).getTime() > now));

          if (active.length < 2 && prev.length > 0) {
            fetchVouchers();
          } else {
            localStorage.setItem("offers_with_expiry", JSON.stringify(active));
          }
          return active;
        });
      }, 600);
    }

    // 2. If NO offers just expired, but we are below threshold, refresh immediately
    const activeCount = offers.filter(o => !o.isExpiring && (!o.expiryTime || new Date(o.expiryTime).getTime() > now)).length;
    if (activeCount < 2 && offers.length > 0 && justExpired.length === 0) {
      fetchVouchers();
    }
  }, [tick, offers]);


  const fetchCategory = async () => {
    try {
      const result = await HomeService.getData();
      let cats = result?.homePageCategoryImages || [];

      // Remove networks and 'All'/'BankPlus' from general categories
      const networksToSeparate = ['Visa', 'Mastercard', 'Rupay'];
      cats = cats.filter((c: any) => 
        c.name !== 'All' && 
        c.name !== 'BankPlus' && 
        c.name !== 'Bank Plus' &&
        !networksToSeparate.includes(c.name)
      );

      if (cats.length > 0) {
        setCategories(cats);
        localStorage.setItem('homepage_categories', JSON.stringify(cats));
      }
    } catch (error) {
      console.error('Error fetching homepage categories:', error);
    }
  };



  // ✅ REFINED PERSISTENT EXPIRY LOGIC (API Compatible)
  const fetchVouchers = async () => {
    try {
      // Don't show global loader for silent background refreshes
      if (offers.length === 0) setLoading(true);

      const identifier = uid || "prelogin";
      
      // Parallel fetch for standard and network-specific offers to ensure "Hot Deals" are always live
      const [result, visaRes, masterRes, rupayRes, topBrandsRes] = await Promise.all([
        HomeService.getVouchers({ uid: identifier }),
        HomeService.searchOffers({ query: 'Visa', uid: identifier }),
        HomeService.searchOffers({ query: 'Mastercard', uid: identifier }),
        HomeService.searchOffers({ query: 'RuPay', uid: identifier }),
        HomeService.searchOffers({ query: 'Top Brands', uid: identifier })
      ]);

      const topBrandsTagged = (topBrandsRes || []).map((o: any) => ({ ...o, isTopBrand: true }));

      const visaTagged = (visaRes || []).map((o: any) => ({ ...o, netName: 'Visa' }));
      const masterTagged = (masterRes || []).map((o: any) => ({ ...o, netName: 'Mastercard' }));
      const rupayTagged = (rupayRes || []).map((o: any) => ({ ...o, netName: 'Rupay' }));

      // Combine and remove duplicates by offerId, prioritizing tagged network offers
      const combinedForNetworks = [
        ...visaTagged,
        ...masterTagged,
        ...rupayTagged,
        ...topBrandsTagged,
        ...(result || [])
      ];

      const uniqueOffersMap = new Map();
      combinedForNetworks.forEach(item => {
        if (!uniqueOffersMap.has(String(item.offerId))) {
          uniqueOffersMap.set(String(item.offerId), item);
        } else {
          // If already exists, prefer the one with a netName tag
          const existing = uniqueOffersMap.get(String(item.offerId));
          const hasNetTag = !existing.netName && item.netName;
          const hasTopTag = !existing.isTopBrand && item.isTopBrand;
          if (hasNetTag || hasTopTag) {
            uniqueOffersMap.set(String(item.offerId), { ...existing, ...item });
          }
        }
      });
      const uniqueOffers = Array.from(uniqueOffersMap.values());

      const now = new Date().getTime();

      // Retrieve existing expiries from localStorage for session persistence
      const storedData = localStorage.getItem("offers_with_expiry");
      const storedOffers: HomepageOffer[] = storedData ? JSON.parse(storedData) : [];

      const updated = (uniqueOffers || []).map((offer: any) => {
        // Robust ID matching
        const stored = storedOffers.find(o => String(o.offerId) === String(offer.offerId));

        // 1. REUSE STORED: If offer has a valid stored expiry, keep it (prevents refresh reset)
        if (stored && stored.expiryTime && new Date(stored.expiryTime).getTime() > now) {
          return { ...offer, expiryTime: stored.expiryTime } as HomepageOffer;
        }

        // 2. USE API EXPIRY: If API provides a valid expiryTime or endDate, use it
        const apiExpiry = offer.expiryTime || offer.endDate;
        if (apiExpiry && new Date(apiExpiry).getTime() > now) {
          return { ...offer, expiryTime: new Date(apiExpiry).toISOString() } as HomepageOffer;
        }

        // 3. FALLBACK: Generate random expiry (30-150 mins) if none exists
        const randomMinutes = Math.floor(Math.random() * 120) + 30;
        return {
          ...offer,
          expiryTime: new Date(now + randomMinutes * 60000).toISOString(),
          redemptionLink: offer.redemptionLink || offer.redemption_url || offer.url || 'https://gohisave.com'
        } as HomepageOffer;
      });

      const { deals, remaining } = getSeededFlashDeals(updated);

      // ✅ GENERATE DYNAMIC NETWORK DEALS
      const dynamicDeals = generateDynamicNetworkDeals(uniqueOffers);
      setFlashDeals(deals);
      setOffers(remaining);
      setNetworkFlashDeals(dynamicDeals);
      localStorage.setItem('network_hot_deals', JSON.stringify(dynamicDeals));
      localStorage.setItem("offers_with_expiry", JSON.stringify(updated));
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error('Error fetching vouchers:', error);
    }
  };

  const searchCategory = (categoryName: string) => {
    setSearchTerm(categoryName);
    setShowSearchResults(true);
  };

  const handleNetworkCardClick = () => {
    if (!uid) {
      onPromptAuth?.();
      return;
    }
    if (!canAccessPremium) {
      navigate('/pricing');
      return;
    }

    setShowPremiumAnimation(true);
    setTimeout(() => {
      setShowPremiumAnimation(false);
      onAiClick?.();
    }, 2500);
  };

  const handleHotDealClick = (deal: any) => {
    if (!uid) {
      onPromptAuth?.();
      return;
    }
    if (!canAccessPremium) {
      navigate('/pricing');
      return;
    }

    navigate(`/offer-details/${deal.offerId || deal.id}`, { state: { offer: deal } });
  };



  // Carousel settings for react-slick
  const settings = {
    infinite: false,
    slidesToShow: 7,
    slidesToScroll: 2,
    arrows: true,
    nextArrow: <CatNextArrow />,
    prevArrow: <CatPrevArrow />,
    dots: false,
    focusOnSelect: true,
    speed: 500,
    swipeToSlide: true,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 6,
          slidesToScroll: 2,
        },
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 2,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 2,
          arrows: false,
          dots: false,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          arrows: false,
          dots: false,
        },
      },
    ],
  };






  const heroSettings = {
    infinite: true,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: false,
    fade: true,
    dots: true,
    autoplay: true,
    autoplaySpeed: 2500,
    speed: 500,
    pauseOnHover: true,
  };
  const generateDynamicNetworkDeals = (allOffers: HomepageOffer[]) => {
    const networks = [
      { name: 'Visa', logo: '/assets/Visa_Logo.png', color: '#1a1f71', defaultTags: ['PREMIUM', 'TRAVEL'] },
      { name: 'Mastercard', logo: '/assets/Mastercard_Logo.png', color: '#ff5f00', defaultTags: ['ELITE', 'LIFESTYLE'] },
      { name: 'Rupay', logo: '/assets/Rupay_Logo.png', color: '#ea5a1e', defaultTags: ['CASHBACK', 'REWARDS'] }
    ];

    const results: any[] = [];
    const usedIds = new Set();
    const today = new Date().toISOString().split('T')[0];
    const dateSeed = today.split('-').reduce((acc, val) => acc + parseInt(val), 0);

    networks.forEach(net => {
      // 1. Collect all potential matches for this network from the total offer pool
      const potentialMatches = allOffers.filter(o => 
        !usedIds.has(o.offerId) && 
        (String(o.netName || '').toLowerCase() === net.name.toLowerCase() ||
         String(o.payment_network || '').toLowerCase() === net.name.toLowerCase() ||
         String(o.network || '').toLowerCase() === net.name.toLowerCase() ||
         String(o.merchantName || '').toLowerCase().includes(net.name.toLowerCase()) || 
         String(o.shortTitle || '').toLowerCase().includes(net.name.toLowerCase()) ||
         String(o.summary || '').toLowerCase().includes(net.name.toLowerCase()) ||
         String(o.title || '').toLowerCase().includes(net.name.toLowerCase()))
      );

      // Seed-based shuffle to ensure variety that changes every day
      const sortedMatches = potentialMatches.sort((a,b) => {
          const valA = (dateSeed * 13 + parseInt(String(a.offerId).replace(/\D/g, '').slice(-5) || "0")) % 777;
          const valB = (dateSeed * 13 + parseInt(String(b.offerId).replace(/\D/g, '').slice(-5) || "0")) % 777;
          return (valA % 2 === 0 ? 1 : -1) - (valB % 2 === 0 ? 1 : -1);
      });

      const networkResults: any[] = [];
      
      // Add up to 2 from API matches
      sortedMatches.slice(0, 2).forEach((offer, idx) => {
        usedIds.add(offer.offerId);
        networkResults.push({
          id: offer.offerId,
          network: net.name,
          title: offer.merchantName || 'Special Offer',
          deal: offer.shortTitle || offer.title || 'Dynamic Deal',
          desc: (offer.summary || offer.shortTitle || '').substring(0, 60),
          logo: net.logo,
          color: net.color,
          tag: net.defaultTags[idx] || 'EXCLUSIVE',
          image: offer.offerImageLink || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=1000',
          ...offer,
          endDate: (offer.expiryTime || offer.endDate) || new Date().toISOString(),
          redemptionLink: offer.redemptionLink || offer.redemption_url || offer.url || 'https://gohisave.com'
        });
      });

      results.push(...networkResults);
    });

    return results;
  };

  return (
    <div style={{ position: 'relative' }}>
      <AnimatePresence>
        {showPremiumAnimation && (
          <motion.div 
            className="premium-redirect-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
             {/* Background Path Animation */}
             <div className="svg-background-wrapper">
                <PathDrawing />
             </div>

             <div className="animation-content">
                <motion.div 
                  className="pulsating-circle"
                  animate={{ 
                    scale: [0.8, 1.2, 0.8],
                    opacity: [0.3, 0.6, 0.3]
                  }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity,
                    ease: "easeInOut" 
                  }}
                />
                
                <motion.img 
                  src="/assets/Visa_Logo.png" 
                  alt="Card" 
                  className="floating-card c1" 
                  initial={{ x: -100, y: -100, opacity: 0, rotate: -20 }}
                  animate={{ x: -150, y: -120, opacity: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: 'spring', damping: 12 }}
                />
                <motion.img 
                  src="/assets/Mastercard_Logo.png" 
                  alt="Card" 
                  className="floating-card c2" 
                  initial={{ x: 100, y: -100, opacity: 0, rotate: 20 }}
                  animate={{ x: 150, y: -160, opacity: 1, rotate: 0 }}
                  transition={{ delay: 0.4, type: 'spring', damping: 12 }}
                />
                <motion.img 
                  src="/assets/Rupay_Logo.png" 
                  alt="Card" 
                  className="floating-card c3" 
                  initial={{ x: 50, y: 100, opacity: 0, rotate: 10 }}
                  animate={{ x: 0, y: 120, opacity: 1, rotate: 0 }}
                  transition={{ delay: 0.6, type: 'spring', damping: 12 }}
                />
                
                <motion.h1 
                  className="animation-text"
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.8 }}
                >
                  <span className="light-main-text">Add your card for</span> <br />
                  <span className="accent-text">personalised offers</span> <br />
                  <span className="light-main-text">and</span> <span className="accent-text">savings</span>
                </motion.h1>
                
                <div className="progress-bar-container">
                   <motion.div 
                    className="progress-bar-fill"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 2.5, ease: "linear" }}
                   />
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>


      {!showSearchResults && (
        <motion.div initial="hidden" animate="visible" variants={containerVariants}>
          <VoucherHeroSection onClaim={onAiClick} />
          <motion.div variants={itemVariants}>
            <Slider className="hero-slider" {...heroSettings}>

          {/* 🔵 SLIDE 1 */}
          <div className="ai-splash ai-slide-1" onClick={onAiClick} style={{ cursor: 'pointer' }}>
            <div className="ai-container">
              <div className="ai-text-block">
                <div className="ai-top-badge">⚡ {creditsRemaining} free searches remaining</div>

                <h1 className="ai-heading">
                  Unlock Hidden Savings <br /> on Every Payment Offers.
                </h1>

                <p className="ai-subtext">
                  Discover the best discounts, cashback, and offers available on your cards — automatically.
                </p>

                <div className="ai-stats">
                  <div><h3>500+</h3><p>Brands</p></div>
                  <div><h3>Real-Time</h3><p>Offers</p></div>
                  <div><h3>Max</h3><p>Savings</p></div>
                </div>

                <CardNetworkHighlights />

                <button className="ai-main-btn" onClick={onAiClick}>
                  Explore Offers →
                </button>
              </div>

              <div className="ai-img-col">
                <div className="ai-video-wrapper" style={{ pointerEvents: 'none' }}>
                  <iframe
                    src="https://www.youtube.com/embed/g4Hv_hmyCzY?autoplay=1&mute=1&loop=1&playlist=g4Hv_hmyCzY&controls=0&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1"
                    title="HiSAVE Video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  ></iframe>
                  {/* Invisible overlay to block interaction and hide YT elements on hover */}
                  <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10 }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* 🟡 SLIDE 2 - How it works */}
          <div className="ai-splash ai-slide-2" onClick={onAiClick} style={{ cursor: 'pointer' }}>
            <div className="ai-slide-centered-wrapper">
              
              <div className="ai-top-badge-how">⚡ How HiSAVE AI works</div>

              <h1 className="ai-heading-centered">Find the best deal in 3 simple steps</h1>
              
              <p className="ai-subtext-centered">
                Tell HiSAVE AI what you want to buy — get instant, personalized cashback offers across all your cards.
              </p>

              <div className="ai-steps-grid">
                
                <div className="ai-step-vessel">
                  <div className="step-num-badge">1</div>
                  <div className="step-content-box">
                    <img src="https://img.icons8.com/clouds/100/chat.png" alt="Ask AI" className="step-icon-img" />
                    <h3 className="step-title">Ask AI</h3>
                    <p className="step-desc">Type what you need — flights, food, shopping, or anything</p>
                  </div>
                </div>

                <div className="ai-step-vessel">
                  <div className="step-num-badge">2</div>
                  <div className="step-content-box">
                    <img src="https://img.icons8.com/clouds/100/search.png" alt="AI Scans" className="step-icon-img" />
                    <h3 className="step-title">AI scans offers</h3>
                    <p className="step-desc">HiSAVE instantly searches across Visa, MC & RuPay offers</p>
                  </div>
                </div>

                <div className="ai-step-vessel">
                  <div className="step-num-badge">3</div>
                  <div className="step-content-box">
                    <img src="https://img.icons8.com/clouds/100/money-bag.png" alt="Save" className="step-icon-img" />
                    <h3 className="step-title">Save instantly</h3>
                    <p className="step-desc">Pick the best cashback deal & pay with the right card</p>
                  </div>
                </div>

              </div>

            </div>
          </div>

          {/* 🟢 SLIDE 3 - Add Cards */}
          <div className="ai-splash ai-slide-3" onClick={() => onShowMyCards && onShowMyCards()} style={{ cursor: 'pointer' }}>
            <div className="ai-slide-centered-wrapper">
              
              <h1 className="ai-heading-centered">Add your cards in seconds</h1>
              <p className="ai-subtext-centered" style={{ marginBottom: '25px' }}>
                Link once — HiSAVE AI does the rest for every purchase
              </p>

              <div className="ai-steps-grid steps-grid-4">
                
                <div className="ai-step-vessel light-vessel">
                  <div className="step-num-badge purple-badge">1</div>
                  <div className="step-content-box">
                    <img src="https://img.icons8.com/fluency/100/smartphone.png" alt="Open" className="step-icon-img" />
                    <h3 className="step-title dark-text-fix">Open HiSAVE</h3>
                    <p className="step-desc dark-text-fix">Launch the app or visit gohisave.com</p>
                  </div>
                </div>

                <div className="ai-step-vessel light-vessel">
                  <div className="step-num-badge purple-badge">2</div>
                  <div className="step-content-box">
                    <img src="https://img.icons8.com/fluency/100/plus.png" alt="Card" className="step-icon-img" />
                    <h3 className="step-title dark-text-fix">Tap "My Cards"</h3>
                    <p className="step-desc dark-text-fix">Click Add Card from the top navbar</p>
                  </div>
                </div>

                <div className="ai-step-vessel light-vessel">
                  <div className="step-num-badge purple-badge">3</div>
                  <div className="step-content-box">
                    <img src="https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f4b3.png" alt="Card" className="step-icon-img" />
                    <h3 className="step-title dark-text-fix">Enter card details</h3>
                    <p className="step-desc dark-text-fix">add bank and card network</p>
                  </div>
                </div>

                <div className="ai-step-vessel light-vessel">
                  <div className="step-num-badge purple-badge">4</div>
                  <div className="step-content-box">
                    <img src="https://img.icons8.com/fluency/100/checked-checkbox.png" alt="Save" className="step-icon-img" />
                    <h3 className="step-title dark-text-fix">Start saving</h3>
                    <p className="step-desc dark-text-fix">AI matches your cards to best offers automatically</p>
                  </div>
                </div>

              </div>

            </div>
          </div>

        </Slider>
        </motion.div>
      </motion.div>
    )}

      {showSearchResults ? (
        <SearchList onBack={() => { setShowSearchResults(false); setSearchTerm('') }} />
      ) : (
        <motion.div initial="hidden" animate="visible" variants={containerVariants}>
          <motion.div variants={itemVariants} className="network-offers-section container mt-4">
            <div className="network-promo-grid">
              
              <div className="network-promo-card visa" onClick={handleNetworkCardClick}>
                <div className="shimmer-layer"></div>
                <div className="card-top-row">
                  <div className="card-chip-vessel">
                    <img src="https://img.icons8.com/plasticine/100/sim-card-chip.png" alt="Chip" className="card-chip-icon" />
                    <div className="card-wireless-signal">
                       <div className="wave"></div><div className="wave"></div><div className="wave"></div>
                    </div>
                  </div>
                  <img src="/assets/Visa_Logo.png" alt="Visa" className="card-network-logo visa-logo-fix" />
                </div>
                <div className="promo-content-minimal">
                </div>
              </div>


              <div className="network-promo-card rupay" onClick={handleNetworkCardClick}>
                <div className="shimmer-layer"></div>
                <div className="card-top-row">
                   <div className="card-chip-vessel">
                      <img src="https://img.icons8.com/plasticine/100/sim-card-chip.png" alt="Chip" className="card-chip-icon" />
                      <div className="card-wireless-signal dark-waves">
                         <div className="wave"></div><div className="wave"></div><div className="wave"></div>
                      </div>
                   </div>
                   <img src="/assets/Rupay_Logo.png" alt="Rupay" className="card-network-logo" />
                </div>
                <div className="promo-content-minimal">
                </div>
              </div>


              <div className="network-promo-card mastercard" onClick={handleNetworkCardClick}>
                <div className="shimmer-layer"></div>
                <div className="card-top-row">
                   <div className="card-chip-vessel">
                      <img src="https://img.icons8.com/plasticine/100/sim-card-chip.png" alt="Chip" className="card-chip-icon" />
                      <div className="card-wireless-signal">
                         <div className="wave"></div><div className="wave"></div><div className="wave"></div>
                      </div>
                   </div>
                   <img src="/assets/Mastercard_Logo.png" alt="Mastercard" className="card-network-logo" />
                </div>
                <div className="promo-content-minimal">
                </div>
              </div>
            </div>
          </motion.div>


          {/* Always show categories instantly - either skeleton or slider */}
          <motion.div variants={itemVariants} className="category-section-wrapper mt-4">

            {categories.length > 0 ? (
              <Slider ref={sliderRef} {...settings}>
                {categories.filter(item => item.name !== 'Exclusive').map((item, index) => (
                  <div key={index} className="flex-shrink-0">
                    <div className="flex flex-col items-center category-carousel">
                      <div className="flex items-center justify-center shadow-md category" onClick={() => searchCategory(item.name)}>
                        <img src={item.icon} alt={item.name} className='category-img' />
                      </div>
                      <div className="text-center category-text">
                        <span className="text-sm font-medium cat-txt">{item.name}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </Slider>
            ) : (
              /* Skeleton Loader for Categories */
              <div className="d-flex gap-4 overflow-hidden px-5 py-2">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                  <div key={i} className="skeleton-category-circle"></div>
                ))}
              </div>
            )}
          </motion.div>




          {!isLoading ? (
            <motion.div variants={itemVariants}>
              {/* 🔥 FLASH DEALS SECTION 🔥 */}
              <div>
                {offers.length > 0 && (
                  <>
                    <div className="flash-deals-wrapper px-5 pb-5 mt-5">
                      <div className="d-flex justify-content-center mb-4">
                        <div className="flash-header-badge">
                          <div className="d-flex align-items-center gap-2">
                            <FaRegClock className="fs-5" /> Today's Hot Deals
                          </div>

                          <div className="flash-timer-divider"></div>
                          <div className="flash-timer-block">
                            Ends in: <span className="timer-countdown">{timeLeft}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flash-deals-container container pt-4">
                        <Slider className="flash-slider" {...{
                          infinite: true,
                          slidesToShow: 2,
                          slidesToScroll: 1,
                          autoplay: true,
                          autoplaySpeed: 3500,
                          pauseOnHover: true,
                          arrows: true,
                          dots: false,
                          nextArrow: <FlashNextArrow />,
                          prevArrow: <FlashPrevArrow />,
                          responsive: [
                            { breakpoint: 1024, settings: { slidesToShow: 2 } },
                            { breakpoint: 768, settings: { slidesToShow: 1 } }
                          ]
                        }}>
                          {networkFlashDeals.map((deal) => (
                            <div key={deal.id} className="px-3">
                              <div 
                                className="network-flash-card" 
                                onClick={() => handleHotDealClick(deal)}
                                style={{
                                  background: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.4)), url('${deal.image}')`,
                                  backgroundSize: 'cover',
                                  backgroundPosition: 'center'
                                }}
                              >
                                <div className="nfc-image-overlay"></div>
                                <div className="nfc-network-badge">
                                  <img src={deal.logo} alt={deal.network} />
                                </div>
                                <div className="nfc-content">
                                  <span className="nfc-tag" style={{ color: deal.color }}>{deal.tag}</span>
                                  <h4 className="nfc-title">{deal.title}</h4>
                                  <p className="nfc-deal">{deal.deal}</p>
                                  <p className="nfc-desc">{deal.desc}</p>
                                </div>
                                <div className="nfc-glow" style={{ backgroundColor: deal.color }}></div>
                              </div>
                            </div>
                          ))}
                        </Slider>
                      </div>

                    </div>

                    {offers.length > 0 && (
                      <>
                         <OfferList
                           title="TOP Offers"
                           offers={offers.slice(0, 6) as any}
                           variant="top-offers"
                         />
                        <div ref={trendingRef} style={{ scrollMarginTop: '20px' }} className="mt-4">
                          <OfferList
                            title="More Trending Offers"
                            offers={offers.slice(6).slice(0, Math.max(0, Math.floor((offers.length - 6) / 4) * 4)) as any}
                            columns={4}
                          />
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="loading-container py-5 mt-5">
              <div className="d-flex justify-content-center">
                <Oval visible={true} height="60" width="60" color="#1D87C9" ariaLabel="oval-loading" />
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default Home;
