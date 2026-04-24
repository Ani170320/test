import React, { useEffect, useRef, useState } from 'react';

import type { CustomArrowProps } from 'react-slick';
import { Oval } from 'react-loader-spinner';
import HomeService from '../services/HomeService';
import { useAuth } from '../context/AuthContext';
import Slider from 'react-slick';
import '../css/HomePage.css';
import CelebrationAnimation from '../components/CelebrationAnimation';

import OfferList from '../components/OfferList';
import SearchList from '../components/SearchList'

import { useSearch } from '../context/SearchContext';

import { FaRegClock } from 'react-icons/fa';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useMotionValue, useTransform, animate, useInView } from 'framer-motion';
import SidebarVideoAnimation from '../components/SidebarVideoAnimation';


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
      stroke="#1e3a8a"
      strokeOpacity="0.3"
      strokeWidth="1.5"
      fill="rgba(0, 224, 255, 0.15)"
      variants={draw}
      custom={1}
      className="hisave-ai-drawing-text"
    >
      HiSAVE AI
    </motion.text>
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

const VoucherHeroSection = ({ onClaim, onAiClick }: { onClaim: () => void, onAiClick?: () => void }) => {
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




  return (
    <div className="new-voucher-banner-wrapper">
      <div className="banner-mesh-bg"></div>

      <div className="banner-content-grid">
        {/* Left Side: Content */}
        <div className="banner-text-content">
          <motion.div
            className="banner-live-offers-tag"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="live-dot"></span>
             live offers · updated daily
          </motion.div>

          <h1 className="banner-hero-heading-new">
            Every card has <br />
            an offer. <span className="dot-sep"></span> <span className="text-red">We find</span> <br />
            <span className="text-green">yours.</span>
          </h1>

          <motion.p
            className="banner-hero-subtext-new"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            HiSave is a focused concierge for VISA, Mastercard and RuPay offers across shopping, dining, fuel, travel & more — powered by HiSave AI that knows your cards and recommends the single best deal, instantly.
          </motion.p>

          <motion.div
            className="banner-cta-group-new"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <button className="btn-ask-ai" onClick={onAiClick}>
              Ask HiSave AI →
            </button>

            <motion.div 
              className="free-offer-badge"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1, duration: 0.6 }}
              style={{ marginLeft: '16px', marginTop: 0 }}
            >
              <div className="badge-glow"></div>
              <span className="badge-icon">⚡</span>
              <span className="badge-text">Start free with 3 AI searches.</span>
            </motion.div>

          </motion.div>

          <div className="banner-features-strip">
            <span>🛡️ 100% secure — no card numbers stored</span>
            <span>✨ Personalized by AI</span>
            <span>🆓 Complimentary to start</span>
          </div>
        </div>

        {/* Right Side: Card Stack Visual */}
        <motion.div
          className="banner-visual-content-new"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          <div className="card-stack-container">
            {/* Blue Card */}
            <motion.div
              className="stack-card card-blue"
              initial={{ y: 0, x: 0, rotate: 0 }}
              animate={{ y: -80, x: -70, rotate: -5 }}
              transition={{ duration: 1, delay: 0.8, type: 'spring' }}
            >
              <div className="card-network-name">Your bank</div>
              <div className="card-chip"></div>
              <div className="card-bottom-row">
                <div className="card-type-tag">CREDIT</div>
                <img src="https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/mastercard.jpg" className="stack-network-logo" alt="Mastercard" />
              </div>
            </motion.div>

            {/* Orange Card */}
            <motion.div
              className="stack-card card-orange"
              initial={{ y: 0, x: 0, rotate: 0 }}
              animate={{ y: 0, x: 0, rotate: 2 }}
              transition={{ duration: 1, delay: 1, type: 'spring' }}
            >
              <div className="card-network-name">HDFC BANK</div>
              <div className="card-chip"></div>
              <div className="card-bottom-row">
                <div className="card-type-tag">DEBIT</div>
                <img src="https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/rupay.jpg" className="stack-network-logo" alt="RuPay" />
              </div>
            </motion.div>

            {/* Green Card */}
            <motion.div
              className="stack-card card-green"
              initial={{ y: 0, x: 0, rotate: 0 }}
              animate={{ y: 80, x: 70, rotate: 5 }}
              transition={{ duration: 1, delay: 1.2, type: 'spring' }}
            >
              <div className="card-network-name">YES BANK</div>
              <div className="card-chip"></div>
              <div className="card-bottom-row">
                <div className="card-type-tag">CREDIT</div>
                <img src="https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/visa.jpg" className="stack-network-logo" alt="Visa" />
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>


    </div>
  );
};


const SecondaryBanner = ({ onAiClick }: { onAiClick?: () => void }) => {
  return (
    <div className="secondary-banner-wrapper">
      <div className="banner-content-grid">
        {/* Left Side: Content */}
        <div className="banner-text-content">
          <div className="ai-mini-badge">
            <span className="sparkle">✨</span> HISAVE AI
          </div>

          <h1 className="secondary-hero-heading">
            Your personal savings assistant 
          </h1>

          <p className="secondary-hero-subtext">
            Add your cards once. Then just ask — <em>“best offer for dinner tonight?”</em> or <em>“biggest fuel cashback on my SBI RuPay?”</em> HiSave AI matches your saved cards to 1000s of live offers and recommends the right one.
          </p>

          <ul className="secondary-feature-list">
            <li><span className="check">✓</span> Personalized to your exact cards</li>
            <li><span className="check">✓</span> Only real, verifiable offers</li>
            <li><span className="check">✓</span> Instant reasoning, no scrolling</li>
          </ul>

          <button className="btn-try-free" onClick={onAiClick}>
            Try HiSave AI free
          </button>
        </div>

        {/* Right Side: Chat Visual */}
          <div className="banner-visual-content">
            <SidebarVideoAnimation />
          </div>
      </div>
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



const CURATED_FALLBACKS = [
  { id: 'visa-1', network: 'Visa', title: 'Visa Global Travel', deal: 'Up to 30% Off International Stays', desc: 'Unlock elite savings on gourmet experiences and luxury hotels.', logo: '/assets/Visa_Logo.png', color: '#1a1f71', tag: 'PREMIUM', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=1000', redemptionLink: 'https://www.visa.co.in/en_in/visa-offers-and-perks/', endDate: new Date(Date.now() + 86400000 * 30).toISOString() },
  { id: 'visa-2', network: 'Visa', title: 'Visa Signature Shopping', deal: 'Flat 10% Off Luxury Brands', desc: 'Secure the best airfare deals and high-end fashion for your next trip.', logo: '/assets/Visa_Logo.png', color: '#1a1f71', tag: 'TRAVEL', image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&q=80&w=1000', redemptionLink: 'https://www.visa.co.in/en_in/visa-offers-and-perks/', endDate: new Date(Date.now() + 86400000 * 14).toISOString() },
  { id: 'mc-1', network: 'Mastercard', title: 'Mastercard Flight Perks', deal: 'Global Airline Privileges', desc: 'Enjoy exclusive flight booking benefits and 24/7 concierge assistance.', logo: '/assets/Mastercard_Logo.png', color: '#ff5f00', tag: 'ELITE', image: 'https://images.unsplash.com/photo-1436491865332-7a61a109c05d?auto=format&fit=crop&q=80&w=1000', redemptionLink: 'https://travel.mastercard.com/', endDate: new Date(Date.now() + 86400000 * 20).toISOString() },
  { id: 'mc-2', network: 'Mastercard', title: 'Mastercard World Elite Dining', deal: 'Complimentary Dessert & Perks', desc: 'Dine at the world\'s finest restaurants with exclusive Mastercard perks.', logo: '/assets/Mastercard_Logo.png', color: '#ff5f00', tag: 'LIFESTYLE', image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1000', redemptionLink: 'https://mcom.mastercard.com/content/mc/offer-exchange/priceless-specials/en_in/india.html', endDate: new Date(Date.now() + 86400000 * 10).toISOString() },
  { id: 'rupay-1', network: 'Rupay', title: 'Rupay Select Rewards', deal: 'Flat ₹2000 Cashback', desc: 'Exclusive cashback on all your major card spends.', logo: '/assets/Rupay_Logo.png', color: '#ea5a1e', tag: 'CASHBACK', image: 'https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&q=80&w=1000', redemptionLink: 'https://www.rupay.co.in/rupay-offers', endDate: new Date(Date.now() + 86400000 * 45).toISOString() },
  { id: 'rupay-2', network: 'Rupay', title: 'Rupay Platinum Deals', deal: '30% Off Grocery Splurge', desc: 'Making every daily essential a deal worth choosing.', logo: '/assets/Rupay_Logo.png', color: '#ea5a1e', tag: 'REWARDS', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1000', redemptionLink: 'https://www.rupay.co.in/rupay-offers', endDate: new Date(Date.now() + 86400000 * 7).toISOString() }
];

const BrandMarquee = () => {
  const brands = [
    { name: '1mg', logo: 'https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/1mg.png' },
    { name: 'Visa', logo: '/assets/Visa_Logo.png' },
    { name: 'Mastercard', logo: '/assets/Mastercard_Logo.png' },
    { name: 'RuPay', logo: '/assets/Rupay_Logo.png' },
    { name: 'Amazon', logo: 'https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/amazon.png' },
    { name: 'Flipkart', logo: 'https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/flipkart.png' },
    { name: 'Myntra', logo: 'https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/myntra.png' },
    { name: 'Swiggy', logo: 'https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/swiggy.png' },
    { name: 'Zomato', logo: 'https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/zomato.png' },
  ];

  const displayBrands = [...brands, ...brands, ...brands];

  return (
    <div className="brand-marquee-section">
      <div className="marquee-container">
        <div className="marquee-track">
          {displayBrands.map((brand, i) => (
            <div key={i} className="marquee-item">
              <img src={brand.logo} alt={brand.name} />
              {!['Visa', 'Mastercard', 'RuPay', 'Amazon', 'Flipkart', 'Myntra', 'Swiggy', 'Zomato', '1mg'].includes(brand.name) && (
                <span className="brand-name">{brand.name}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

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
        return parsed;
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

      const networksToKeep = ['Visa', 'Mastercard', 'Rupay'];
      cats = cats.filter((c: any) =>
        networksToKeep.includes(c.name)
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

      // Combine and filter to keep ONLY network-specific offers
      const networksList = ['visa', 'mastercard', 'rupay'];
      const rawCombined = [
        ...visaTagged,
        ...masterTagged,
        ...rupayTagged,
        ...topBrandsTagged,
        ...(result || [])
      ];

      const combinedForNetworks = rawCombined.filter(o => {
        const mName = String(o.merchantName || '').toLowerCase();
        const title = String(o.title || '').toLowerCase();
        const netTag = String(o.netName || '').toLowerCase();
        const payNet = String(o.payment_network || '').toLowerCase();
        const net = String(o.network || '').toLowerCase();

        return networksList.some(n =>
          mName.includes(n) || title.includes(n) || netTag.includes(n) || payNet.includes(n) || net.includes(n)
        );
      });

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

      // ✅ GENERATE DYNAMIC NETWORK DEALS
      const dynamicDeals = generateDynamicNetworkDeals(uniqueOffers);
      setOffers(updated);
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
    infinite: true,
    slidesToShow: 7,
    slidesToScroll: 1,
    arrows: true,
    nextArrow: <CatNextArrow />,
    prevArrow: <CatPrevArrow />,
    dots: false,
    autoplay: true,
    autoplaySpeed: 3000,
    speed: 800,
    cssEase: "cubic-bezier(0.4, 0, 0.2, 1)",
    focusOnSelect: true,
    swipeToSlide: true,
    pauseOnHover: true,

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
          arrows: true,
          dots: false,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          arrows: true,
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
    fade: false, // Changed from true to false for more "sliding" feel
    dots: true,
    autoplay: true,
    autoplaySpeed: 4000,
    speed: 1000,
    cssEase: "cubic-bezier(0.645, 0.045, 0.355, 1.000)",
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
      const sortedMatches = potentialMatches.sort((a, b) => {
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
    <div className="homepage-master-container" style={{ position: 'relative' }}>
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
          {/* Banners & Sliders */}
          <VoucherHeroSection onClaim={onShowMyCards} onAiClick={onAiClick} />
          <SecondaryBanner onAiClick={onAiClick} />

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
              </div>
            </div>
          </motion.div>



          {/* 🧩 THREE STEPS INFOGRAPHIC 🧩 */}
          <motion.div variants={itemVariants} className="three-steps-wrapper container mt-5">
            <h2 className="three-steps-heading">Three steps. That's it.</h2>
            <div className="steps-grid">
              <div className="step-card">
                <span className="step-number">01</span>
                <h3 className="step-title">Add your cards</h3>
                <p className="step-desc">Just bank and network (no card number or CVV needed)

                </p>
              </div>
              <div className="step-card">
                <span className="step-number">02</span>
                <h3 className="step-title">Ask HiSave AI</h3>
                <p className="step-desc">Say what you want to buy. AI matches it to your exact cards in seconds.</p>
              </div>
              <div className="step-card">
                <span className="step-number">03</span>
                <h3 className="step-title">Save every time</h3>
                <p className="step-desc">Redeem offers and maximize savings on every purchase.</p>
              </div>
            </div>
          </motion.div>





          {!isLoading ? (
            <motion.div variants={itemVariants}>
              {/* 🔥 FLASH DEALS SECTION 🔥 */}
              <div>
                {networkFlashDeals.length > 0 && (
                  <>

                    {/* 💎 DUAL PLAN PRICING 💎 */}
                    <div className="dual-plans-section container">
                      <div className="section-header-mini">
                        <span className="mini-tag">PLANS</span>
                        <h2 className="plans-promo-headline">Start your premium from ₹129/mo</h2>
                      </div>
                      <div className="plans-grid">
                        {/* starter */}
                        <div className="plan-box starter-box">
                          <h3 className="plan-name-v2">Starter</h3>
                          <div className="plan-price-v2">
                            <span className="currency">₹</span>
                            <span className="amount">0</span>
                            <span className="period">/ forever</span>
                          </div>
                          <ul className="plan-features-v2">
                            <li><span className="check">✔</span> Browse all live offers</li>
                          <li><span className="check">✔</span> 3 AI credits</li>
                          <li><span className="check">✔</span> Try HiSAVE AI – find best card offers instantly</li>
                          <li><span className="check">✔</span> Upgrade anytime for instant savings</li>
                          
                          
                          </ul>
                          <button className="plan-btn-v2 btn-white" onClick={() => navigate('/hisave-ai')}>Start free</button>
                        </div>

                        {/* plus */}
                        <div className="plan-box plus-box">
                          <div className="premium-badge-v3">PREMIUM</div>
                          <h3 className="plan-name-v2">HiSave Plus</h3>
                          <div className="plan-price-v2">
                            <span className="currency">₹</span>
                            <span className="amount">129</span>
                            <span className="period">/ mo</span>
                          </div>
                          <ul className="plan-features-v2">
                            <li><span className="check">✔</span> 15 AI powered card offers per month</li>
                            <li><span className="check">✔</span> Costs just ₹8.60 per AI check</li>
                            <li><span className="check">✔</span> Unlock Maximum Discounts Instantly</li>
                            <li><span className="check">✔</span> Uncover Hidden Card based Offers</li>
                          </ul>
                          <button className="plan-btn-v2 btn-black" onClick={() => navigate('/pricing')}>Go Premium →</button>
                        </div>
                      </div>
                    </div>
                    {/* 🚀 FINAL CTA SECTION (ENHANCED MOTION) 🚀 */}
                    <motion.div
                      className="final-cta-wrapper container"
                      initial={{ opacity: 0, y: 60, scale: 0.9 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="final-cta-card">
                        <motion.h2
                          className="cta-heading"
                          initial={{ opacity: 0, x: -30 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.4, duration: 0.8 }}
                        >
                          Stop guessing. Start saving.
                        </motion.h2>
                        <motion.p
                          className="cta-subtext"
                          initial={{ opacity: 0, x: 30 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.6, duration: 0.8 }}
                        >
                          Your cards know more than you think. Let HiSave AI pick the best one, every time.
                        </motion.p>
                        <motion.div
                          className="cta-btns"
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.8, duration: 0.6 }}
                        >
                          <button className="cta-btn-primary" onClick={onAiClick}>Try HiSave AI →</button>
                        </motion.div>
                      </div>
                    </motion.div>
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
      <CelebrationAnimation />
    </div>
  );
};

export default Home;
