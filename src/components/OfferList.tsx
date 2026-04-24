// OfferList.tsx
import React from 'react';
import '../css/offerList.css';
import '../css/HomePage.css'; 
import { useNavigate } from 'react-router-dom';

interface Offer {
  sourceImageLink: string;
  offerId: string;
  offerImageLink: string;
  merchantName: string;
  shortTitle: string;
  source: string;
  [key: string]: string;
  title: string;
}

interface OfferListProps {
  offers: Offer[];
  title?: string;
  subtitle?: string;
  actionNode?: React.ReactNode;
  disableContainer?: boolean;
  columns?: 3 | 4;
  variant?: 'default' | 'top-offers';
  isAuthenticated?: boolean;
  isPaidUser?: boolean;
  onPromptAuth?: () => void;
}

const OfferList: React.FC<OfferListProps> = ({ 
  offers, 
  title = "Trending Offers", 
  subtitle, 
  actionNode,
  disableContainer = false,
  columns = 3,
  variant = 'default',
  isAuthenticated = false,
  isPaidUser = false,
  onPromptAuth
}) => {
  const navigate = useNavigate();

  const cardDetails = (offer: Offer) => {
    navigate(`/offer-details/${offer.offerId}`, { state: { offer } });
  };

  const content = (
    <>
      <div className="section-header-row">
        <div className="section-title-block">
          <h3>{title}</h3>
          {subtitle && <p className="section-subtitle">{subtitle}</p>}
        </div>
        {actionNode && <div className="section-action-text">{actionNode}</div>}
      </div>
      
      <div className="row g-4">
        {offers.map((offer) => {
          const colClass = columns === 4 ? "col-12 col-md-6 col-lg-3" : "col-12 col-md-6 col-lg-4";
          const isTopOffer = variant === 'top-offers';
          
          return (
            <div key={offer.offerId} className={colClass}>
              <div className={`custom-card-wrapper ${isTopOffer ? 'top-offer-card' : ''}`} onClick={() => cardDetails(offer)}>
                {isTopOffer && <div className="top-offer-badge">✨ TOP OFFER</div>}
                <img className="source-image" src={offer.sourceImageLink || "/assets/gift-card.png"} alt="logo" loading="lazy" onError={(e) => { e.currentTarget.style.display='none' }} />

                <img 
                  className="offer-image" 
                  src={offer.offerImageLink || offer.sourceImageLink || "/assets/card.png"} 
                  alt={offer.merchantName} 
                  loading="lazy"
                  onError={(e) => { 
                    e.currentTarget.src = "/assets/card.png";
                  }} 
                />
                
                <div className="text-style">
                  <div className="offer-title" style={{ marginBottom: '8px' }}>{offer.merchantName || "Special Offer"}</div>
                  <div className="offer-text">{offer.shortTitle || offer.title || offer.summary}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );

  if (disableContainer) {
    return <div className="py-2">{content}</div>;
  }

  return <div className="container py-4">{content}</div>;
};

export default OfferList;


