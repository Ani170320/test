import React, { useEffect, useRef, useState } from 'react';
import type { CustomArrowProps } from 'react-slick';
import { Oval } from 'react-loader-spinner';
import Header from '../components/header';
import Footer from '../components/footer';
import HomeService from '../services/HomeService';
import Slider from 'react-slick'; // Import react-slick
import LoadingEarnings from '../components/loader';
import '../css/HomePage.css';

import OfferList from '../components/OfferList';
import SearchList from '../components/SearchList'

import { useSearch } from '../context/SearchContext';

import { FaArrowLeft, FaArrowRight, FaRegClock } from 'react-icons/fa';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useNavigate } from "react-router-dom";

interface CategoryItem {
  icon: string;
  name: string;
}

interface CarouselItem {
  icon: string;
  name: string;
}


interface Offer {
  offerId: number;
  merchantName: string;
  shortTitle: string;
  offerImageLink: string;
  redemptionLink: string;
}

const FlashNextArrow = (props: CustomArrowProps) => {
  const { className, onClick } = props;
  return (
    <div
      className={className}
      style={{ display: "flex", alignItems: "center", justifyContent: "center", right: "-45px", background: "none", zIndex: 10 }}
      onClick={onClick}
    >
      <FiChevronRight style={{ color: '#94a3b8', fontSize: '38px', strokeWidth: '1.2px' }} />
    </div>
  );
};

const FlashPrevArrow = (props: CustomArrowProps) => {
  const { className, onClick } = props;
  return (
    <div
      className={className}
      style={{ display: "flex", alignItems: "center", justifyContent: "center", left: "-45px", background: "none", zIndex: 10 }}
      onClick={onClick}
    >
      <FiChevronLeft style={{ color: '#94a3b8', fontSize: '38px', strokeWidth: '1.2px' }} />
    </div>
  );
};

const Home: React.FC = () => {
  const [isLoading, setLoading] = useState(false);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [carouselImages, setCarouselImages] = useState<CarouselItem[]>([]);
  const sliderRef = useRef<Slider | null>(null);
  const [vouchers, setVouchers] = useState<Offer[]>([]);
  const [offers, setOffers] = useState([]);
  let navigate = useNavigate();

  const { showSearchResults, setShowSearchResults, searchTerm, setSearchTerm } = useSearch();

  // Timer logic for Flash Deals
  const [timeLeft, setTimeLeft] = useState(18522); // 5 hours, 8 mins, 42 secs
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  useEffect(() => {

    setTimeout(() => {
      window.dispatchEvent(new Event("resize"));
    }, 100);


    fetchCategory();
    fetchCarousel();
    fetchVouchers();
  }, []);


  const fetchCategory = async () => {
    try {
      setLoading(true);
      const result = await HomeService.getData();
      let cats = result?.homePageCategoryImages || [];
      
      // Remove 'All' category as requested
      cats = cats.filter((c: any) => c.name !== 'All');

      // Define card network categories
      const cardNetworks = [
        { name: 'Visa', icon: 'public/assets/Visa_logo.png' },
        { name: 'Mastercard', icon: 'public/assets/Mastercard_logo.png' },
        { name: 'Rupay', icon: 'public/assets/Rupay_logo.png' }
      ];

      // Insert after 'Hotels' or at the beginning if Hotels not found
      const hotelIdx = cats.findIndex((c: any) => c.name === 'Hotels');
      if (hotelIdx !== -1) {
        cats.splice(hotelIdx + 1, 0, ...cardNetworks);
      } else {
        cats.unshift(...cardNetworks);
      }

      setCategories(cats);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error('Error fetching homepage categories:', error);
    }
  };

  const fetchCarousel = async () => {
    try {
      setLoading(true);
      const result = await HomeService.getCarousel();
      const imageLinks = result
        ?.filter((offer: any) => offer?.c_image_link) // optional: remove if all have it
        .map((offer: any) => offer.c_image_link);
      setCarouselImages(imageLinks);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error('Error fetching carousel images:', error);
    }
  };

  const fetchVouchers = async () => {
    try {
      setLoading(true);
      const result = await HomeService.getVouchers();
      console.log('res', result); console.log('res', result);

      setOffers(result || []);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error('Error fetching carousel images:', error);
    }
  };

  const searchCategory = (categoryName: string) => {
    setSearchTerm(categoryName);
    setShowSearchResults(true);
  };

  // Carousel settings for react-slick
  const settings = {
    infinite: false, // Looping the carousel
    slidesToShow: 10, // Number of slides shown at once
    slidesToScroll: 3, // Number of slides to scroll at once
    arrows: false, // No need for next/prev arrows
    dots: true, // Show dots for navigation
    // centerMode: true, // Center the active slide
    focusOnSelect: true, // Allow focusing on a specific slide when clicked
    speed: 500, // Transition speed
    // draggable: true, // Allow dragging with mouse
    swipeToSlide: true, // Swipe to next slide
    responsive: [
      {
        breakpoint: 425,
        settings: {
          slidesToShow: 4, // 1 slide on small screens
          slidesToScroll: 2,
          dots: false,
        },
      },
      {
        breakpoint: 320,
        settings: {
          slidesToShow: 3, // 1 slide on small screens
          slidesToScroll: 1,
          dots: false,
        },
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 8, // 1 slide on small screens
          slidesToScroll: 3,
        },
      },
      {
        breakpoint: 820,
        settings: {
          slidesToShow: 8, // 1 slide on small screens
        },
      },
      {
        breakpoint: 765,
        settings: {
          slidesToShow: 8, // 1 slide on small screens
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


  const PrevArrow = ({ onClick }: { onClick?: () => void }) => (
    <button
      className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-2 shadow-md z-10 hover:bg-gray-100"
      onClick={onClick}
    >
      <FaArrowLeft className="text-gray-700 text-xl" />
    </button>
  );

  const NextArrow = ({ onClick }: { onClick?: () => void }) => (
    <button
      className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-2 shadow-md z-10 hover:bg-gray-100"
      onClick={onClick}
    >
      <FaArrowRight className="text-gray-700 text-xl" />
    </button>
  );



  // Move this before carousel_settings
  const NxtArrow: React.FC<CustomArrowProps> = ({ onClick }) => {
    return (
      <div className="custom-arrow left-arrow" onClick={onClick}>
        <div className="arrow-icon rotate-180" />
      </div>
    );
  };

  const PreArrow: React.FC<CustomArrowProps> = ({ onClick }) => {
    return (
      <div className="custom-arrow left-arrow" onClick={onClick}>
        <div className="arrow-icon" />
      </div>
    );
  };

  // Now it's safe to use these in carousel_settings
  const carosel_settings = {
    infinite: false,
    slidesToShow: 2,
    slidesToScroll: 1,
    arrows: true,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    dots: true,
    focusOnSelect: true,
    speed: 500,
    // draggable: true,
    swipeToSlide: true,
    responsive: [
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  const carousel_settings = {
    infinite: false,
    slidesToShow: 2,
    slidesToScroll: 1,
    arrows: true, // Enable default arrows
    dots: true,
    // focusOnSelect: true,
    speed: 500,
    // draggable: true,
    // swipeToSlide: true,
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


      <Slider className="hero-slider" {...heroSettings}>

        {/* 🔵 SLIDE 1 */}
        <div className="ai-splash">
          <div className="ai-container">
            <div className="ai-text-block">
              <div className="ai-top-badge">⚡ 3 free searches remaining</div>

              <h1 className="ai-heading">
                Paying Full Price? <br /> Not Anymore.
              </h1>

              <p className="ai-subtext">
                Don't swipe blind. Link your Visa, RuPay, or Mastercard to instantly unlock hidden discounts and cashbacks on your favorite brands.
              </p>

              <div className="ai-stats">
                <div><h3>500+</h3><p>Brands</p></div>
                <div><h3>All</h3><p>Major Banks</p></div>
                <div><h3>100%</h3><p>Secure</p></div>
              </div>

              <button className="ai-main-btn">Explore Card Offers →</button>
            </div>

            <div className="ai-img-col">
              <img src="/assets/flight.png" className="ai-image" />
            </div>
          </div>
        </div>

        {/* 🟡 SLIDE 2 */}
        <div className="ai-splash">
          <div className="ai-container">
            <div className="ai-text-block">
              <div className="ai-top-badge">⚡ AI Powered Savings</div>

              <h1 className="ai-heading">
                Just Ask. <br /> We’ll Find the Savings.
              </h1>

              <p className="ai-subtext">
                Meet HiSAVE AI. Tell us what you're looking for—from "cheapest flights" to "local takeout"—unlock the best offers tailored to your cards.
              </p>

              <div className="ai-stats">
                <div><h3>Max</h3><p>Cashbacks</p></div>
                <div><h3>Instant</h3><p>Discovery</p></div>
                <div><h3>100%</h3><p>Secure</p></div>
              </div>

              <button
                className="ai-main-btn"
                onClick={() => navigate("/hisave-ai")}
              >
                Ask HiSAVE AI →
              </button>
            </div>

            <div className="ai-img-col">
              <img src="/assets/card.png" className="ai-image" />
            </div>
          </div>
        </div>

        {/* 🟢 SLIDE 3 */}
        <div className="ai-splash">
          <div className="ai-container">
            <div className="ai-text-block">
              <div className="ai-top-badge">🔒 100% Safe & Secure</div>

              <h1 className="ai-heading">
                Add Your Card. <br /> Not Your Details.
              </h1>

              <p className="ai-subtext">
                Add your HDFC, SBI, ICICI, or any card once — and we’ll show every offer, cashback, and reward you’re eligible for.
                <br /><br />
                No card number. No CVV. No risk.
              </p>

              <div className="ai-stats">
                <div><h3>All</h3><p>Major Banks</p></div>
                <div><h3>Zero</h3><p>Sensitive Data</p></div>
                <div><h3>100%</h3><p>Secure</p></div>
              </div>

              <button className="ai-main-btn">Add Your Card →</button>
            </div>

            <div className="ai-img-col">
              <img src="/assets/card.png" className="ai-image" />
            </div>
          </div>
        </div>

      </Slider>

      {/* <Header /> */}
      {showSearchResults ? (
        <SearchList searchTerm={searchTerm} onBack={() => { setShowSearchResults(false); setSearchTerm('') }} />
      ) : (
        <>
          {!isLoading && (
            <>
              <div className="px-5 py-6 bg-gray-100 mt-2 mb-2" onWheel={handleWheel}>
                <Slider ref={sliderRef} key={categories.length} {...settings}>
                  {categories.filter(item => item.name !== 'Exclusive').map((item, index) => (
                    <div key={index} className="flex-shrink-0">
                      <div className="flex flex-col items-center category-carousel">
                        <div className="flex items-center justify-center shadow-md category " onClick={() => searchCategory(item.name)}>
                          <img src={item.icon} alt={item.name} className='category-img' />
                        </div>
                        <div className="text-center category-text">
                          <span className="text-sm font-medium cat-txt">{item.name}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </Slider>
              </div>

              <div className="d-none carousel-container px-5 py-6 bg-gray-100 mt-2 mb-2" onWheel={handleWheel}>
                <Slider className="carousel-banner" {...carousel_settings}>
                  {carouselImages.map((img, index) => (
                    <div key={index} className="px-2">
                      <img src={img} alt={`carousel-${index}`} className="carousel-img w-full h-auto rounded-lg object-cover" />
                    </div>
                  ))}
                </Slider>
              </div>

              {/* 🔥 FLASH DEALS SECTION 🔥 */}
              {offers.length > 0 && (
                <div className="flash-deals-wrapper px-5 pb-5 mt-5">
                  <div className="flash-deals-header text-center mb-5">
                    <h2 className="mb-2" style={{ fontFamily: "'Inter', sans-serif", fontSize: "32px", fontWeight: 800, color: "#1e293b", textTransform: "uppercase" }}>FLASH DEALS</h2>
                    <div className="d-flex justify-content-center">
                      <div className="d-flex align-items-center gap-2" style={{ backgroundColor: "#fef2f2", color: "#e11d48", padding: "8px 24px", borderRadius: "30px", fontWeight: 700, fontSize: "16px", boxShadow: "0 2px 4px rgba(225, 29, 72, 0.1)" }}>
                        <FaRegClock className="fs-5" /> Ends in {formatTime(timeLeft)}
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
                      {offers.slice(0, 4).map((deal: any, idx: number) => (
                        <div key={idx} className="px-3">
                          <div className="flash-card-premium">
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
              )}

              {offers.length > 0 && (
            <>
              <OfferList 
                title="TOP Offers"
                offers={offers.slice(0, 6)}
              />
              <div className="mt-4">
                <OfferList 
                  title="More Trending Offers"
                  offers={offers.slice(6).slice(0, Math.max(0, Math.floor((offers.length - 6) / 4) * 4))}
                  columns={4}
                />
              </div>
            </>
          )}
            </>
          )}

          {isLoading && (
            <div className="loading-overlay">
              <Oval visible={true} height="80" width="80" color="#3b82f6" ariaLabel="oval-loading" wrapperStyle={{}} wrapperClass="" />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;