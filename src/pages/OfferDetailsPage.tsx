import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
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
    
        if (list && list.length > 0) {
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
        }

        // Apply defaults if sections are empty
        if (redeemSection.length === 0) {
            redeemSection = [
                'Click on the "Redeem Offer" button to proceed.',
                'You will be redirected to the merchant\'s official website or app.',
                'Select your desired products and add them to your cart.',
                'Complete your purchase, and the discount/cashback will be handled as per the merchant\'s policy.'
            ];
        }

        if (termsSection.length === 0) {
            termsSection = [
                'This offer is valid for a limited period and subject to availability.',
                'Rewards or discounts are processed based on the merchant’s validation of the transaction.',
                'The offer cannot be combined with other ongoing promotions unless specified by the merchant.',
                'HiSAVE is a discovery platform and is not responsible for merchant-side product issues or fulfillment.'
            ];
        }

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
        <div className="detailed-page-wrapper">
            <div className="card-details-container">
                <div className="back-header">
                    <button className="back-button" style={{ marginBottom: 0 }} onClick={() => navigate('/')}>
                        <FaArrowLeft />
                    </button>
                    <h2 className="voucher-title">{type} Details</h2>
                </div>

                <div className="image-container">
                    <img src={offer.offerImageLink} alt={offer.merchantName} className="card-image" />
                </div>

                <div className="offer-text-content">
                    <div className="title-desc-stack">
                        <h3 className="merchant-name">{offer.merchantName}</h3>
                        <p className="offer-summary">{offer.summary}</p>
                    </div>

                    <div className='icon-container'>
                        <div className="icon-wrapper">
                            <img src='/assets/heart.png' alt='heart' className='like-img'/>
                        </div>
                        <div className="icon-wrapper">
                            <img src='/assets/share.png' alt='share' className='share-img'/>
                        </div>
                    </div>

                    <div className="valid-date-section">
                        <div className="info-pill validity-pill">
                            <span className="valid">Expires: </span>
                            <span className="valid-date-text">{formattedEndDate}</span>
                        </div>
                        <div className="info-pill days-pill">
                            <span className="days-left">{daysLeft} days left</span>
                        </div>
                    </div>

                    <div className='voucher-list'>
                        {denomination.map((item, index) => (
                            <div key={index} className="voucher-item-card">
                                {/* Desktop View */}
                                <div className="voucher-section desktop-only">
                                    <div className="voucher-field">
                                        <span className="voucher-label">Value</span>
                                        <span className="voucher-value">₹{item.denominations}</span>
                                    </div>
                                    <div className="voucher-field">
                                        <span className="voucher-label">Price</span>
                                        <span className="voucher-value">₹{item.sold_price}</span>
                                    </div>
                                    <div className="discount-badge">
                                        <span className="discount-no">{item.discount_percentage}% OFF</span>
                                    </div>
                                </div>

                                {/* Mobile View */}
                                <div className="mob-voucher-section mobile-only">
                                    <div className="voucher-top-row">
                                        <div className="mob-voucher-field">
                                            <span className="mob-voucher-label">Value</span>
                                            <span className="mob-voucher-value">₹{item.denominations}</span>
                                        </div>
                                        <div className="mob-voucher-field">
                                            <span className="mob-voucher-label">Price</span>
                                            <span className="mob-voucher-value">₹{item.sold_price}</span>
                                        </div>
                                        <div className="discount-badge sm">
                                            <span className="discount-no">{item.discount_percentage}% OFF</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {redeemLink !== '' && (
                        <a href={uid ? redeemLink : '#'} target={uid ? '_blank' : undefined} rel={uid ? 'noopener noreferrer' : undefined} 
                            className='redeem-offer-btn text-decoration-none'
                            onClick={(e) => {
                                if (!uid) {
                                    e.preventDefault();
                                    onLoginClick();
                                } else triggerRedeemEvent()
                            }} 
                        >
                            <span className="redeem-offer-txt">
                                Redeem Offer
                            </span>
                            <img src="/assets/offer-redeem.png" alt="Redeem" className="redeem-offer-icon" /> 
                        </a>
                    )}

                    <div className="expand-section-container">
                        <div className="expand-header" onClick={() => expandRedeem()}>
                            <span className="expand-title">How to redeem?</span>
                            <img src='/assets/expand.png' alt='expand' className={`expand-img ${showRedeem ? 'rotate' : ''}`} />
                        </div>

                        {showRedeem && (
                            <div className="expand-content-steps">
                                {redeemSection.map((item: string, index: number) => (
                                    <div key={index} className="step-card">
                                        <div className="step-number">{index + 1}</div>
                                        <div className="step-text">
                                            {item.startsWith('http') ? (
                                                <a href={item} target="_blank" rel="noopener noreferrer" className="step-link">{item}</a>
                                            ) : (item)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="terms-card-container">
                <div className="expand-section-container tertiary-card">
                    <div className="expand-header" onClick={() => expandTandC()}>
                        <span className="expand-title">Terms & Conditions</span>
                        <img src='/assets/expand.png' alt='expand' className={`expand-img ${showTnC ? 'rotate' : ''}`} />
                    </div>

                    {showTnC && (
                        <div className="expand-content-terms">
                            <ul className="terms-list">
                                {termsSection.map((item: string, index: number) => (
                                    <li key={index} className="term-item">{item}</li>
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
