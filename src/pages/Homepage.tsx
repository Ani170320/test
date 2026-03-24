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
import SearchList  from '../components/SearchList'

import { useSearch } from '../context/SearchContext';

import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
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

const Home: React.FC = () => {
  const [isLoading, setLoading] = useState(false);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [carouselImages, setCarouselImages] = useState<CarouselItem[]>([]);
  const sliderRef = useRef<Slider | null>(null);
  const [vouchers, setVouchers] = useState<Offer[]>([]);
  const [offers, setOffers] = useState([]);
  let navigate = useNavigate();
  
  const { showSearchResults, setShowSearchResults, searchTerm, setSearchTerm } = useSearch();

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
      setCategories(result?.homePageCategoryImages || []);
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
      console.log('res', result);console.log('res', result);
      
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
      <div className="ai-btn-col">
        <button className="ai-main-btn">Explore Card Offers →</button>
      </div>
      <div className="ai-center-text">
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
      </div>

      <div className="ai-right-img">
        <img src="/assets/flight.png" className="ai-image" />
      </div>
    </div>
  </div>

  {/* 🟡 SLIDE 2 */}
  <div className="ai-splash">
    <div className="ai-container">
      <div className="ai-btn-col">
        <button 
          className="ai-main-btn"
          onClick={() => navigate("/hisave-ai")}
        >
          Ask HiSAVE AI →
        </button>
      </div>
      <div className="ai-center-text">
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
      </div>

      <div className="ai-right-img">
        <img src="/assets/card.png" className="ai-image" />
      </div>
    </div>
  </div>

  {/* 🟢 SLIDE 3 */}
  <div className="ai-splash">
    <div className="ai-container">
      <div className="ai-btn-col">
        <button className="ai-main-btn">Add Your Card →</button>
      </div>
      <div className="ai-center-text">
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
      </div>

      <div className="ai-right-img">
        <img src="/assets/card.png" className="ai-image" />
      </div>
    </div>
  </div>

</Slider>

      {/* <Header /> */}
    {showSearchResults ? (
      <SearchList searchTerm={searchTerm} onBack={() => {setShowSearchResults(false); setSearchTerm('')}} />
    ) : (
      <>
        {!isLoading && (
          <>
          <div className="px-5 py-6 bg-gray-100 mt-2 mb-2" onWheel={handleWheel}>
            <Slider ref={sliderRef} key={categories.length} {...settings}>
              {categories.filter(item => item.name !== 'Exclusive').map((item, index) => (
                <div key={index} className="flex-shrink-0">
                  <div className="flex flex-col items-center category-carousel">
                    <div className="flex items-center justify-center shadow-md category "  onClick={() => searchCategory(item.name)}>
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

          <div>
            <OfferList offers={offers} />
          </div>
          </>
        )}
        
        {isLoading && (
        <div className="loading-overlay">
            <Oval visible={true} height="80" width="80" color="#3b82f6" ariaLabel="oval-loading" wrapperStyle={{}} wrapperClass="" />
        </div>
      ) }
      </>
    )}
    </div>
  );
};

export default Home;
