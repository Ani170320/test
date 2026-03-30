import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import HomeService from '../services/HomeService';
import { useAuth } from '../context/AuthContext';
import '../css/OfferDetailsPage.css'; 

type DenominationType = {
    denominations: number;
    sold_price: number;
    discount_percentage: number;
    product_code: string;
};

interface OfferDetailsProps {
    onLoginClick: () => void;
}

const OfferDetails: React.FC<OfferDetailsProps> = ({ onLoginClick }) => {
    const [denomination, setDenomination] = useState<DenominationType[]>([]);
    const [showRedeem, setShowRedeem] = useState(false);
    const [showTnC, setShowTnC] = useState(false);
    const { uid } = useAuth(); 
    
    const location = useLocation();
    const navigate = useNavigate();
    const offer = location.state?.offer;
    const redeemLink = offer?.redemptionLink || '';

    let type = ''
    const endDateStr = offer?.endDate || ''; 
    const endDate = new Date(endDateStr);
    const now = new Date();
    const timeDiff = endDate.getTime() - now.getTime();
    const daysLeft = Math.max(Math.ceil(timeDiff / (1000 * 60 * 60 * 24)), 0);

    const formattedEndDate = endDate.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });

    const extractSections = (list: string[]) => {
        let redeemSection: string[] = [];
        let termsSection: string[] = [];
        let current: 'redeem' | 'terms' | null = null;
    
        list.forEach((item: string) => {
            const lowerItem = item.toLowerCase();
            if (lowerItem.includes('how to redeem') || lowerItem.includes('steps to redeem')) {
                current = 'redeem';
                return;
            } else if (lowerItem.includes('terms & conditions')) {
                current = 'terms';
                return;
            }
            if (current === 'redeem') {
                redeemSection.push(item);
            } else if (current === 'terms') {
                termsSection.push(item);
            }
        });
        return { redeemSection, termsSection };
    };
    
    const { redeemSection, termsSection } = extractSections(offer?.redemptionList || []);

    if (offer?.source === 'vouchers_edenred') {
        type = 'Voucher'
    } else {
        type = 'Offer'
    }

    useEffect(() => {    
        window.scrollTo(0, 0);
        if (type === 'Voucher') {
            fetchDenominations()
        }
        if (type === 'Offer') {
            triggerUserEvent()
        }
    }, [offer]);

    if (!offer) {
        return <div className="p-4 text-center">No offer found.</div>;
    }

    const triggerUserEvent = async () => {
        try {
            const payload = {
                'uid': uid,
                'eventName': 'viewOffer',
                'offerId': offer.offerId?.toString() ?? '',
            };
            await HomeService.logUserEvent(payload)
        } catch (error) {
            console.error('Error event trigger:', error);
        }
    }

    const triggerRedeemEvent = async () => {
        try {
            const payload = {
                eventName: 'redeemoffer',
                offerId: offer.offerId?.toString() ?? '',
                eventLogInfo: redeemLink,
            };
            await HomeService.logUserEventWithInfo(payload)
        } catch (error) {
            console.error('Error event trigger:', error);
        }
    }
        
    const fetchDenominations = async () => {
        try {
            const payload = { brand_name: offer.shortTitle };
            const result = await HomeService.getDenominations(payload);
            setDenomination(result)
        } catch (error) {
            console.error('Error fetching denominations:', error);
        }
    };

    const expandRedeem = () => setShowRedeem(!showRedeem);
    const expandTandC = () => setShowTnC(!showTnC);
      
    return (
        <div className="card-details-container">
            <div className="back-header" onClick={() => navigate('/')}>
                <img src="/assets/arrow-left.png" alt="back" className="back-arrow" />
                <h2 className="voucher-title">{type} Details</h2>
            </div>

            <div className="image-container mt-3">
                <img src={offer.offerImageLink} alt={offer.merchantName} className="card-image" />
            </div>

            <div className="offer-text-content">
                <h3 className="merchant-name">{offer.merchantName}</h3>
                <p className="offer-summary">{offer.summary}</p>
                <div className='icon-container'>
                    <img src='/assets/heart.png' alt='heart' className='like-img'/>
                    <img src='/assets/share.png' alt='heart' className='share-img'/>
                </div>

                <div className="valid-date-section">
                    <span className="valid">Valid til</span>
                    <div className='days-section'>
                        <span className="valid-date-text">{formattedEndDate}</span>
                        <span className="days-left">{daysLeft} days left</span>
                    </div>
                </div>

                <div className='voucher'>
                    {denomination.map((item, index) => (
                        <div key={index}>
                            {/* Desktop View */}
                            <div className="voucher-section mt-4 desktop-only">
                                <div className="voucher-field">
                                    <span className="voucher-label">Voucher Value</span>
                                    <span className="voucher-value">₹{item.denominations}</span>
                                </div>
                                <div className="voucher-field">
                                    <span className="voucher-label">Voucher Price</span>
                                    <span className="voucher-value">₹{item.sold_price}</span>
                                </div>
                                <div className="discount-value">
                                    <div className="discount-text">Discount</div>
                                    <div className="discount-no">{item.discount_percentage}%</div>
                                </div>
                            </div>

                            {/* Mobile View */}
                            <div className="mob-voucher-section mt-3 mobile-only">
                                <div className="voucher-top-row">
                                    <div className="mob-voucher-field">
                                        <span className="mob-voucher-label">Voucher Value</span>
                                        <span className="mob-voucher-value">₹{item.denominations}</span>
                                    </div>
                                    <div className="mob-voucher-field">
                                        <span className="mob-voucher-label">Voucher Price</span>
                                        <span className="mob-voucher-value">₹{item.sold_price}</span>
                                    </div>
                                </div>
                                <div className="voucher-bottom-row">
                                    <div className="discount-value">
                                        <span className="discount-text">Discount</span>
                                        <span className="discount-no">{item.discount_percentage}%</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {redeemLink !== '' && (
                    <a href={uid ? redeemLink : '#'} target={uid ? '_blank' : undefined} rel={uid ? 'noopener noreferrer' : undefined} 
                        className='mt-2 mb-2 redeem-offer-btn text-decoration-none'
                        onClick={(e) => {
                            if (!uid) {
                                e.preventDefault();
                                onLoginClick();
                            } else triggerRedeemEvent()
                        }} 
                    >
                        <div className='redeem-offer'>
                            <span className="redeem-offer-txt">
                                Redeem Offer <img src="/assets/offer-redeem.png" alt="Redeem" className="redeem-offer-icon" /> 
                            </span>
                        </div>
                    </a>
                )}

                <div className="expand-section d-flex flex-column mt-2">
                    <div className="d-flex justify-content-between align-items-center" onClick={() => expandRedeem()}>
                        <span className="expand">How to redeem?</span>
                        <img src='/assets/expand.png' alt='expand' className={`expand-img ${showRedeem ? 'rotate' : ''}`} />
                    </div>

                    {showRedeem && (
                        <div className="expand-content mt-2">
                            <ul className="bullet-list">
                                {redeemSection.map((item: string, index: number) => (
                                    <li key={index}>
                                        {item.startsWith('http') ? (
                                            <a href={item} target="_blank" rel="noopener noreferrer">{item}</a>
                                        ) : (item)}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                <div className="expand-section d-flex flex-column mt-2">
                    <div className="d-flex justify-content-between align-items-center" onClick={() => expandTandC()}>
                        <span className="expand">Terms & Conditions</span>
                        <img src='/assets/expand.png' alt='expand' className={`expand-img ${showTnC ? 'rotate' : ''}`} />
                    </div>

                    {showTnC && (
                        <div className="expand-content mt-2">
                            <ul className="bullet-list">
                                {termsSection.map((item: string, index: number) => (
                                    <li key={index}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OfferDetails;
