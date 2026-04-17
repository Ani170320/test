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
  const dateSeed = parseInt(todayString.split('-').join(''));

  const sorted = [...allOffers].sort((a, b) => {
    const valA = (dateSeed * 31 + parseInt(String(a.offerId).replace(/\D/g, '').slice(-8) || "0")) % 10000;
    const valB = (dateSeed * 31 + parseInt(String(b.offerId).replace(/\D/g, '').slice(-8) || "0")) % 10000;
    return (Math.sin(valA) - Math.sin(valB));
  });

  const deals = sorted.slice(0, 4);
  const flashIds = new Set(deals.map(o => String(o.offerId)));
  const remaining = allOffers.filter(o => !flashIds.has(String(o.offerId)));

  return { deals, remaining };
};

const CURATED_FALLBACKS = [
  { id: 'visa-1', network: 'Visa', title: 'Visa Infinite Exclusive', deal: '50% Off Luxury Dining', desc: 'Unlock elite savings on gourmet experiences.', logo: '/assets/Visa_Logo.png', color: '#1a1f71', tag: 'PREMIUM', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=1000' },
  { id: 'visa-2', network: 'Visa', title: 'Visa Signature Offers', deal: 'Buy 1 Get 1 on Flights', desc: 'Secure the best airfare deals for your next trip.', logo: '/assets/Visa_Logo.png', color: '#1a1f71', tag: 'TRAVEL', image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&q=80&w=1000' },
  { id: 'mc-1', network: 'Mastercard', title: 'Priceless Mastercard', deal: 'Extra 40% on Fashion', desc: 'The world of high fashion, now pricelessly affordable.', logo: '/assets/Mastercard_Logo.png', color: '#ff5f00', tag: 'ELITE', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=1000' },
  { id: 'mc-2', network: 'Mastercard', title: 'Mastercard World Elite', deal: 'Free Airport Lounges', desc: 'Travel in comfort with world-class lounge access.', logo: '/assets/Mastercard_Logo.png', color: '#ff5f00', tag: 'LIFESTYLE', image: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&q=80&w=1000' },
  { id: 'rupay-1', network: 'Rupay', title: 'Rupay Select Rewards', deal: 'Flat ₹2000 Cashback', desc: 'Exclusive cashback on all your major card spends.', logo: '/assets/Rupay_Logo.png', color: '#ea5a1e', tag: 'CASHBACK', image: 'https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&q=80&w=1000' },
  { id: 'rupay-2', network: 'Rupay', title: 'Rupay Platinum Deals', deal: '30% Off Grocery Splurge', desc: 'Making every daily essential a deal worth choosing.', logo: '/assets/Rupay_Logo.png', color: '#ea5a1e', tag: 'REWARDS', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1000' }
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

  const [networkFlashDeals, setNetworkFlashDeals] = useState<any[]>(CURATED_FALLBACKS);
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

      const result = await HomeService.getVouchers();
      const now = new Date().getTime();

      // Retrieve existing expiries from localStorage for session persistence
      const storedData = localStorage.getItem("offers_with_expiry");
      const storedOffers: HomepageOffer[] = storedData ? JSON.parse(storedData) : [];

      const updated = (result || []).map((offer: any) => {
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
          expiryTime: new Date(now + randomMinutes * 60000).toISOString()
        } as HomepageOffer;
      });

      const { deals, remaining } = getSeededFlashDeals(updated);

      // ✅ GENERATE DYNAMIC NETWORK DEALS
      const dynamicNetworkDeals = generateDynamicNetworkDeals(updated);

      setFlashDeals(deals);
      setOffers(remaining);
      setNetworkFlashDeals(dynamicNetworkDeals.length > 0 ? dynamicNetworkDeals : CURATED_FALLBACKS);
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
      const matches = allOffers.filter(o => 
        !usedIds.has(o.offerId) && 
        (String(o.merchantName || '').toLowerCase().includes(net.name.toLowerCase()) || 
         String(o.shortTitle || '').toLowerCase().includes(net.name.toLowerCase()) ||
         String(o.summary || '').toLowerCase().includes(net.name.toLowerCase()) ||
         String(o.title || '').toLowerCase().includes(net.name.toLowerCase()))
      );

      const seededMatches = matches.sort((a,b) => {
          const valA = (dateSeed * 31 + parseInt(String(a.offerId).replace(/\D/g, '').slice(-6) || "0")) % 10000;
          const valB = (dateSeed * 31 + parseInt(String(b.offerId).replace(/\D/g, '').slice(-6) || "0")) % 10000;
          return (Math.sin(valA) - Math.sin(valB));
      });

      seededMatches.slice(0, 2).forEach((offer, idx) => {
        usedIds.add(offer.offerId);
        results.push({
          id: offer.offerId,
          network: net.name,
          title: offer.merchantName || 'Special Offer',
          deal: offer.shortTitle || offer.title || 'Dynamic Deal',
          desc: offer.summary || offer.shortTitle || 'Exclusive savings available for your card.',
          logo: net.logo,
          color: net.color,
          tag: net.defaultTags[idx] || 'EXCLUSIVE',
          image: offer.offerImageLink || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=1000'
        });
      });
    });

    return results;
  };

  return (
    <div>


      {!showSearchResults && (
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
        )}

      {/* <Header /> */}
      {showSearchResults ? (
        <SearchList onBack={() => { setShowSearchResults(false); setSearchTerm('') }} />
      ) : (
        <>
        <div className="network-offers-section container mt-4">
            <div className="network-promo-grid">
              
              <div className="network-promo-card visa" onClick={() => {
                if (!uid) { onPromptAuth?.(); return; }
                if (!canAccessPremium) { navigate('/pricing'); return; }
                searchCategory('Visa');
              }}>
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


              <div className="network-promo-card rupay" onClick={() => {
                if (!uid) { onPromptAuth?.(); return; }
                if (!canAccessPremium) { navigate('/pricing'); return; }
                searchCategory('Rupay');
              }}>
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


              <div className="network-promo-card mastercard" onClick={() => {
                if (!uid) { onPromptAuth?.(); return; }
                if (!canAccessPremium) { navigate('/pricing'); return; }
                searchCategory('Mastercard');
              }}>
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
          </div>


          {/* Always show categories instantly - either skeleton or slider */}
          <div className="category-section-wrapper mt-4">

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
          </div>




          {!isLoading ? (
            <>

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
                            {
                              breakpoint: 1024,
                              settings: {
                                slidesToShow: 2,
                              }
                            },
                            {
                              breakpoint: 768,
                              settings: {
                                slidesToShow: 1,
                              }
                            }
                          ]
                        }}>
                          {networkFlashDeals.map((deal) => (
                            <div key={deal.id} className="px-3">
                              <div 
                                className="network-flash-card" 
                                onClick={() => {
                                  if (!uid) {
                                    onPromptAuth?.();
                                    return;
                                  }
                                  if (!canAccessPremium) {
                                    navigate('/pricing');
                                    return;
                                  }
                                  const offerProxy = {
                                    offerId: deal.id,
                                    merchantName: deal.title,
                                    summary: deal.desc,
                                    shortTitle: deal.deal,
                                    offerImageLink: deal.image,
                                    sourceImageLink: deal.logo,
                                    endDate: new Date(new Date().getTime() + 10 * 24 * 60 * 60 * 1000).toISOString(),
                                    redemptionLink: 'https://gohisave.com', 
                                    source: 'network_highlight'
                                  };
                                  navigate(`/offer-details/${deal.id}`, { state: { offer: offerProxy } });
                                }}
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
            </>
          ) : (
            <div className="loading-container py-5 mt-5">
              <div className="d-flex justify-content-center">
                <Oval visible={true} height="60" width="60" color="#1D87C9" ariaLabel="oval-loading" />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
