import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Oval } from 'react-loader-spinner';
import { toast } from 'react-toastify';
import { FaSearch, FaFilter } from 'react-icons/fa';

import HomeService from '../services/HomeService';
import { useAuth } from '../context/AuthContext';
import '../css/VoucherPage.css';

const VoucherPage = () => {
    const [offers, setOffers] = useState<any[]>([]);
    const [filteredOffers, setFilteredOffers] = useState<any[]>([]);
    const [isLoading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    
    const [activeNetwork, setActiveNetwork] = useState("All Networks");
    const [activeCategory, setActiveCategory] = useState("All categories");

    const navigate = useNavigate();
    const { uid } = useAuth();

    useEffect(() => {    
        window.scrollTo(0, 0);
        fetchCardOffers();
    }, [uid]);

    const fetchCardOffers = async () => {
        try {
            setLoading(true);
            const identifier = uid || "guest";
            
            // Fetch Visa, Mastercard, and RuPay offers explicitly as requested
            const [visaRes, masterRes, rupayRes] = await Promise.all([
                HomeService.searchOffers({ query: 'Visa', uid: identifier }),
                HomeService.searchOffers({ query: 'Mastercard', uid: identifier }),
                HomeService.searchOffers({ query: 'RuPay', uid: identifier })
            ]);

            const visaTagged = (visaRes || []).map((o: any) => ({ ...o, netName: 'Visa' }));
            const masterTagged = (masterRes || []).map((o: any) => ({ ...o, netName: 'Mastercard' }));
            const rupayTagged = (rupayRes || []).map((o: any) => ({ ...o, netName: 'RuPay' }));

            const combined = [...visaTagged, ...masterTagged, ...rupayTagged];
            
            // Deduplicate by offerId
            const unique = Array.from(new Map(combined.map(item => [item.offerId, item])).values());
            
            setOffers(unique);
            setFilteredOffers(unique);
        } catch (error) {
            console.error('Error fetching card offers:', error);
            toast.error("Failed to load offers.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let result = offers;

        // Search Filter
        if (searchQuery) {
            result = result.filter(o => 
                o.merchantName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                o.title?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Network Filter
        if (activeNetwork !== "All Networks") {
            result = result.filter(o => (o.netName || '').toLowerCase() === activeNetwork.toLowerCase());
        }

        // Category Filter
        if (activeCategory !== "All categories") {
            result = result.filter(o => {
                const cat = (o.categoryName || '').toLowerCase();
                const active = activeCategory.toLowerCase();
                if (active === 'dine in') return cat.includes('din') || cat.includes('food');
                if (active === 'flights') return cat.includes('flight') || cat.includes('travel');
                if (active === 'hotels') return cat.includes('hotel') || cat.includes('travel');
                if (active === 'electronics') return cat.includes('elect') || cat.includes('tech');
                if (active === 'movies') return cat.includes('movi') || cat.includes('entert');
                if (active === 'gifiting') return cat.includes('gift');
                return cat.includes(active);
            });
        }

        setFilteredOffers(result);
    }, [searchQuery, activeNetwork, activeCategory, offers]);

    const networks = ["All Networks", "VISA", "Mastercard", "RuPay"];
    const categories = [
        "All categories", 
        "Flights", 
        "Hotels", 
        "Dine In", 
        "Movies", 
        "electronics", 
        "gifiting", 
        "Fashion", 
        "Birthday"
    ];

    return (
        <div className="catalog-page">
            <header className="catalog-header">
                <div className="header-text-group">
                    <span className="catalog-badge">THE CATALOG</span>
                    <h1>All offers.</h1>
                    <p>Live card offers across Visa, Mastercard, and RuPay — updated daily for your savings.</p>
                </div>
                
                <div className="catalog-search-wrapper">
                    <FaSearch className="search-icon-catalog" />
                    <input 
                        type="text" 
                        placeholder="Search merchants, offers..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </header>

            <section className="catalog-filters">
                <div className="filter-row">
                    {networks.map(net => (
                        <button 
                            key={net}
                            className={`filter-pill ${activeNetwork === net ? 'active' : ''}`}
                            onClick={() => setActiveNetwork(net)}
                        >
                            {net}
                        </button>
                    ))}
                </div>

                <div className="filter-row category-row">
                    <div className="filter-icon-box"><FaFilter /></div>
                    {categories.map(cat => (
                        <button 
                            key={cat}
                            className={`filter-pill ${activeCategory === cat ? 'active' : ''}`}
                            onClick={() => setActiveCategory(cat)}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </section>

            <main className="catalog-grid-container">
                {isLoading ? (
                    <div className="loading-state">
                        <Oval visible={true} height="60" width="60" color="#f97316" />
                    </div>
                ) : filteredOffers.length > 0 ? (
                    <div className="offers-grid-minimal">
                        {filteredOffers.map((offer, idx) => (
                            <motion.div 
                                key={offer.offerId} 
                                className="offer-card-minimal"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                onClick={() => navigate(`/offer-details/${offer.offerId}`, { state: { offer } })}
                            >
                                <div className="offer-card-top">
                                    <div className="merchant-logo-placeholder">
                                        {offer.sourceImageLink && <img src={offer.sourceImageLink} alt="" />}
                                    </div>
                                    <div className={`network-badge-mini ${(offer.netName || 'Visa').toLowerCase()}`}>
                                        {offer.netName || 'VISA'}
                                    </div>
                                </div>
                                <div className="offer-merchant">{offer.merchantName}</div>
                                <div className="offer-title-min">{offer.shortTitle || offer.title}</div>
                                <div className="offer-value-min">10% OFF</div>
                                <div className="offer-sub-min">Up to ₹2,000 • Min ₹5,000</div>
                                <div className="offer-footer-min">
                                    <div className="offer-validity">
                                        <span className="validity-icon">🛍️</span> Valid till 2026-03-31
                                    </div>
                                    <div className="promo-code-box">{offer.promoCode || 'VISA10'}</div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-catalog">
                        <h3>No offers found</h3>
                        <p>Try adjusting your filters or search query.</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default VoucherPage;


