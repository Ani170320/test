import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import HomeService from '../services/HomeService';
import { Oval } from 'react-loader-spinner';
import { useNavigate } from 'react-router-dom';
import '../css/offerList.css';
import '../css/HomePage.css';
import { FaArrowLeft } from 'react-icons/fa';


interface Offer {
  sourceImageLink: string;
  offerId: string;
  offerImageLink: string;
  merchantName: string;
  shortTitle: string;
  source: string;  
  [key: string]: string;
  title:string;
  summary?: string;
}

const SearchList = ({ onBack }: { onBack: () => void }) => {
  const { searchTerm } = useSearch();
  const { uid, user } = useAuth();

  const [offers, setOffers] = useState<Offer[]>([]);
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!searchTerm || searchTerm.length < 3) {
      setOffers([]);
      return;
    }
    
    const delayDebounceFn = setTimeout(() => {
      fetchOffers();
    }, 400); // 400ms debounce to prevent flicker

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const fetchOffers = async () => {
    try {
      setLoading(true);
      setError('');

      const isNetwork = ['Visa', 'Mastercard', 'Rupay'].includes(searchTerm);
      
      const search_payload: any = {
        searchPhrase: searchTerm,
        banks: [],
        cardNetworks: isNetwork ? [searchTerm] : [],
        user_country: "India",
        uid: uid || "Not Logged in Web User",
      };

      
      if (user?.pmt_methods) {
        search_payload.paymentMethods = user.pmt_methods;
      }
  
      const search_data = await HomeService.searchOffers(search_payload);
      setOffers(search_data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching offers:', error);
      setError('Failed to fetch offers. Please try again.');
      setLoading(false);
    }
  };
  
  const navigate = useNavigate();
  
  const cardDetails = (offer: Offer) => {
    const isNetworkSearch = ['Visa', 'Mastercard', 'Rupay'].includes(searchTerm || '');
    const isPaidUser = user?.is_paid === true || user?.is_paid === 'true' || (user?.ai_credits_remaining !== undefined && user.ai_credits_remaining > 0);

    // Requirement: Network offers (Visa/Mastercard/Rupay) are restricted to paid customers
    if (isNetworkSearch && !isPaidUser) {
      navigate('/pricing');
      return;
    }

    navigate(`/offer-details/${offer.offerId}`, { state: { offer } });
  };

  return (
    <div className="container py-5">
      <div className="back-header" onClick={onBack}>
          <button className="back-button">
            <FaArrowLeft />
          </button>
          <h2 className="cart-title">Search Results</h2>
      </div>

      
      {isLoading ? (
        <div className="loading-overlay">
            <Oval visible={true} height="80" width="80" color="#f97316" ariaLabel="oval-loading" />
        </div> 
      ) : (    
        <div className="row g-4 mt-2">
          {error && <p className="text-center text-danger py-4">{error}</p>}
          {offers.length === 0 && !error && (
            <p className="text-center py-4">No offers found for "{searchTerm}"</p>
          )}
          
          {offers.filter((offer) => offer.source?.toLowerCase() !== 'vouchers_edenred').map((offer) => (
            <div key={offer.offerId} className="col-12 col-md-6 col-lg-4">
              <div className="custom-card-wrapper" onClick={() => cardDetails(offer)}>
                <img 
                  className="source-image" 
                  src={offer.sourceImageLink || "/assets/gift-card.png"} 
                  alt="logo" 
                  onError={(e) => { e.currentTarget.style.display='none' }} 
                />
                <img 
                  className="offer-image" 
                  src={offer.offerImageLink || offer.sourceImageLink || "/assets/gift-card.png"} 
                  alt={offer.merchantName} 
                  onError={(e) => { e.currentTarget.style.display='none' }} 
                />
                
                <div className="text-style">
                  <div className="offer-title" style={{ marginBottom: '8px' }}>
                    {offer.merchantName || "Special Offer"}
                  </div>
                  <div className="offer-text">
                    {offer.shortTitle || offer.title || offer.summary}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchList;


