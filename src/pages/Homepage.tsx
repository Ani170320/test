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

const Home: React.FC<HomeProps> = ({ onShowMyCards, onAiClick }) => {
  const { user } = useAuth();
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
  const [carouselData, setCarouselData] = useState<any[]>(() => {
    try {
      const cached = localStorage.getItem('homepage_carousel_data');
      if (cached) return JSON.parse(cached);
    } catch (e) { }
    return [];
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
  let navigate = useNavigate();

  const { searchTerm, showSearchResults, setShowSearchResults, setSearchTerm } = useSearch() as any;

  const [tick, setTick] = useState(0);
  const [timeLeft, setTimeLeft] = useState("");

  const creditsRemaining = user?.ai_credits_remaining ?? 0;


  useEffect(() => {
    fetchCategory();
    fetchCarousel();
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

  const handleBannerClick = (offer: any) => {
    console.log('Banner clicked, offer data:', offer);
    if (!offer) return;
    
    // 1. If there's an explicit redirection link (from c_link or our previous keys)
    const websiteUrl = offer.c_link || offer.c_redirect_link || offer.redemptionLink || offer.redemption_link;
    if (websiteUrl) {
      console.log('Redirecting to website:', websiteUrl);
      window.open(websiteUrl, '_blank');
      return;
    }

    // 2. If it's an internal offer type
    if (offer.offerId) {
      console.log('Navigating to offer-details:', offer.offerId);
      navigate(`/offer-details/${offer.offerId}`);
      return;
    }

    // 3. Falling back to search/filter if c_type is 'category' or other identifiers exist
    const brand = offer.brand || offer.title || "";
    const merchant = offer.merchantName || offer.source || "";
    
    if (brand || merchant) {
        const query = (brand && merchant && !String(brand).includes(String(merchant)))
            ? `${merchant} ${brand}`
            : (brand || merchant);
        
        console.log('Triggering internal filter for:', query);
        setSearchTerm(query);
        setShowSearchResults(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }
    console.warn('Banner clicked but no action identified for offer:', offer);
  };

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

      // Remove 'All' and 'BankPlus' categories
      cats = cats.filter((c: any) => c.name !== 'All' && c.name !== 'BankPlus' && c.name !== 'Bank Plus');

      // Define card network categories
      const cardNetworks = [
        { name: 'Visa', icon: '/assets/Visa_Logo.png' },
        { name: 'Mastercard', icon: '/assets/Mastercard_Logo.png' },
        { name: 'Rupay', icon: '/assets/Rupay_Logo.png' }
      ];

      // Insert after 'Hotels' or at the beginning if Hotels not found
      const hotelIdx = cats.findIndex((c: any) => c.name === 'Hotels');
      if (hotelIdx !== -1) {
        cats.splice(hotelIdx + 1, 0, ...cardNetworks);
      } else {
        cats.unshift(...cardNetworks);
      }

      if (cats.length > 0) {
        setCategories(cats);
        localStorage.setItem('homepage_categories', JSON.stringify(cats));
      }
    } catch (error) {
      console.error('Error fetching homepage categories:', error);
    }
  };

  const fetchCarousel = async () => {
    try {
      if (carouselData.length === 0) setLoading(true);
      const result = await HomeService.getCarousel();
      const validOffers = (result || []).filter((offer: any) => offer?.c_image_link);
      setCarouselData(validOffers);
      localStorage.setItem('homepage_carousel_data', JSON.stringify(validOffers));
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error('Error fetching carousel images:', error);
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

      setFlashDeals(deals);
      setOffers(remaining);
      localStorage.setItem("offers_with_expiry", JSON.stringify(updated));
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error('Error fetching vouchers:', error);
    }
  };

  const searchCategory = (categoryName: string) => {
    if (['Visa', 'Mastercard', 'Rupay'].includes(categoryName)) {
      if (onAiClick) {
        onAiClick();
      } else {
        navigate('/hisave-ai');
      }
      return;
    }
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

  // Mouse scroll support
  const handleWheel = (e: React.WheelEvent) => {
    if (e.deltaY > 0) {
      sliderRef.current?.slickNext(); // Scroll down
    } else {
      sliderRef.current?.slickPrev(); // Scroll up
    }
  };




  // Now it's safe to use these in carousel_settings
  const carousel_settings = {
    infinite: false,
    slidesToShow: 2,
    slidesToScroll: 1,
    arrows: true,
    nextArrow: <FlashNextArrow />,
    prevArrow: <FlashPrevArrow />,
    dots: true,
    speed: 500,
    responsive: [
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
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
                <img src="/assets/flight.png" className="ai-image ai-image-slide1" />
              </div>
            </div>
          </div>

          {/* 🟡 SLIDE 2 */}
          <div className="ai-splash ai-slide-2" onClick={onAiClick} style={{ cursor: 'pointer' }}>
            <div className="ai-container">
              <div className="ai-text-block">
                <div className="ai-top-badge">⚡ AI Powered Savings</div>

                <h1 className="ai-heading">
                  Just Ask HiSAVE AI. <br /> We’ll Find the Best Deals.
                </h1>

                <p className="ai-subtext">
                  Tell HiSAVE AI what you need — from flights to food — and get the best offers instantly.
                </p>

                <div className="ai-stats">
                  <div><h3>Max</h3><p>Cashbacks</p></div>
                  <div><h3>Instant</h3><p>Discovery</p></div>
                  <div><h3>Personalized</h3><p>Deals</p></div>
                </div>

                <CardNetworkHighlights />

                <button
                  className="ai-main-btn"
                  onClick={onAiClick}
                >
                  Ask HiSAVE AI →
                </button>
              </div>

              <div className="ai-img-col">
                <img src="/assets/3d.png" className="ai-image ai-image-slide2" />
              </div>
            </div>
          </div>

          {/* 🟢 SLIDE 3 */}
          <div className="ai-splash ai-slide-3" onClick={onAiClick} style={{ cursor: 'pointer' }}>
            <div className="ai-container">
              <div className="ai-text-block">
                <div className="ai-top-badge">🔒 100% Safe & Secure</div>

                <h1 className="ai-heading">
                  Add Your Card <br /> in Seconds
                </h1>

                <p className="ai-subtext">
                  Securely add your card to unlock real-time offers, cashback, and rewards.
                  <br /><br />
                  No CVV required, and your card details are never stored.
                </p>

                <div className="ai-stats">
                  <div><h3>Real-Time</h3><p>Offer Sync</p></div>
                  <div><h3>AI-Powered</h3><p>Savings</p></div>
                  <div><h3>Zero</h3><p>Risk</p></div>
                </div>

                <CardNetworkHighlights />

                <button className="ai-main-btn" onClick={onShowMyCards}>Add Your Card →</button>
              </div>

              <div className="ai-img-col">
                <img src="/assets/card.png" className="ai-image" />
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
          {/* Always show categories instantly - either skeleton or slider */}
          <div className="category-section-wrapper">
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

          {/* Always show carousel once loaded */}
          {carouselData.length > 0 && (
            <div className="carousel-container px-5 py-6 bg-gray-100 mt-2 mb-2" onWheel={handleWheel}>
              <Slider className="carousel-banner" {...carousel_settings}>
                {carouselData.map((offer, index) => (
                  <div key={index} className="px-2" onClick={() => handleBannerClick(offer)} style={{ cursor: 'pointer' }}>
                    <img
                      src={offer.c_image_link}
                      alt={`carousel-${index}`}
                      className="carousel-img w-full h-auto rounded-lg object-cover"
                    />
                  </div>
                ))}
              </Slider>
            </div>
          )}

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
                            <FaRegClock className="fs-5" /> Today's Flash Deals
                          </div>
                          <div className="flash-timer-divider"></div>
                          <div className="flash-timer-block">
                            Ends in: <span className="timer-countdown">{timeLeft}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flash-deals-container container pt-4">
                        <Slider className="flash-slider" {...{
                          infinite: offers.length > 2,
                          slidesToShow: 2,
                          slidesToScroll: 1,
                          autoplay: true,
                          autoplaySpeed: 3000,
                          pauseOnHover: false,
                          arrows: true,
                          dots: false,

                          nextArrow: <FlashNextArrow />,
                          prevArrow: <FlashPrevArrow />,
                          responsive: [
                            {
                              breakpoint: 992,
                              settings: {
                                slidesToShow: 1,
                              }
                            }
                          ]
                        }}>
                          {flashDeals.map((deal: any) => (
                            <div key={deal.offerId} className="px-3">
                              <div className={`flash-card-premium ${deal.isExpiring ? 'expiring' : ''}`}>
                                <div className="flash-premium-content">
                                  <div className="flash-premium-text-block">
                                    <h4 className="flash-premium-title">{deal.shortTitle || "Up to 50% Off"}</h4>
                                    <p className="flash-premium-subtitle">On {deal.merchantName}</p>
                                  </div>
                                </div>

                                <div className="flash-premium-image">
                                  <img src={deal.offerImageLink || deal.sourceImageLink} alt={deal.merchantName} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                                </div>

                                <button className="flash-premium-btn" onClick={() => navigate(`/offer-details/${deal.offerId}`, { state: { offer: deal } })}>Grab Deal</button>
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
