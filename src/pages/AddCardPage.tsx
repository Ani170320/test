import React, { useState } from "react";
import "../css/AddCardPage.css";
import { useAuth } from "../context/AuthContext";
import { useUserCards } from "../context/UserCardContext";
import { toast } from 'react-toastify';


const AddCardPage: React.FC = () => {
  const { uid } = useAuth();
  const { cards, banks, cardList, addCard, deleteCard, fetchCards } = useUserCards();

  const [activeTab, setActiveTab] = useState("add");
  const [cardType, setCardType] = useState("credit");
  const [network, setNetwork] = useState("");
  const [bankName, setBankName] = useState("");
  const [cardName, setCardName] = useState("");
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  const mergedBanks = Array.from(new Set([
    ...banks,
    ...cards.map(c => c.bankName)
  ]));

  const filteredCards = [...cardList, ...cards].filter((card: any) => {
    return (
      bankName &&
      card.bankName === bankName &&
      card.cardType.toLowerCase().trim() === cardType.toLowerCase().trim() &&
      card.cardName.toLowerCase().includes(search.toLowerCase())
    );
  });

  const handleAddCard = async () => {
    if (!uid) {
      toast.error("❌ Please login to add a card");
      return;
    }

    const finalBank = bankName || search;
    const finalCard = cardName || search;

    if (!finalBank || !finalCard || !network) {
      toast.warn("⚠️ Please fill all fields");
      return;
    }


    try {
      setLoading(true);

      await addCard({
        uid: uid,
        paymentMethod: {
          pmtType: cardType + " card",
          network: network.toLowerCase(),
          cardName: finalCard,
          bankName: finalBank,
          walletType: null,
          upiType: null
        }
      });

      await fetchCards();

      setBankName("");
      setCardName("");
      setNetwork("");
      setSearch("");
      setShowDropdown(false);
      setActiveTab("cards");

    } catch (error) {
      console.log("Add error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ac-page">
      <div className="ac-container">
        <div className="ac-header">
           <div>
              <h1 className="ac-title">My Cards</h1>
              <p className="ac-subtitle">Manage your payment options securely</p>
           </div>
        </div>

        <div className="ac-tabs">
          <button
            className={activeTab === "cards" ? "ac-tab active" : "ac-tab"}
            onClick={() => setActiveTab("cards")}
          >
            My Cards <span className="ac-badge">{cards.length}</span>
          </button>

          <button
            className={activeTab === "add" ? "ac-tab active" : "ac-tab"}
            onClick={() => setActiveTab("add")}
          >
            Add New Card
          </button>
        </div>

        {activeTab === "cards" && (
          <div className="ac-cards-section">
            {cards.length === 0 ? (
              <div className="ac-empty">
                <h3>No cards added yet</h3>
                <p>Start by adding your first card to get personalized offers.</p>
                <button className="ac-add-first-btn" onClick={() => setActiveTab("add")}>Add Card</button>
              </div>
            ) : (
              <div className="ac-card-grid">
                {cards.map((card: any, index: number) => (
                  <div key={index} className="ac-card-item" style={{ background: index % 2 === 0 ? 'linear-gradient(135deg, #1e3a8a, #f97316)' : 'linear-gradient(135deg, #0f172a, #334155)' }}>
                    <div className="ac-card-content">
                      <div className="ac-card-top">
                        <span className="ac-card-bank">{card.bankName}</span>
                        <span className="ac-network-badge">{card.network.toUpperCase()}</span>
                      </div>
                      <div className="ac-chip"></div>
                      <div className="ac-card-number">•••• •••• •••• ••••</div>
                      <div className="ac-card-bottom">
                         <div>
                            <div className="ac-card-label">Card Holder</div>
                            <div className="ac-card-value">{card.cardName}</div>
                         </div>
                         <div>
                            <div className="ac-card-label">Type</div>
                            <div className="ac-card-value">{card.pmtType}</div>
                         </div>
                      </div>
                      <button 
                        className="ac-delete-btn" 
                        onClick={async (e) => {
                          e.stopPropagation();
                          if (window.confirm(`Are you sure you want to delete ${card.cardName}?`)) {
                            const success = await deleteCard(card);
                            if (success) {
                              toast("🗑️ Card deleted successfully", { className: 'grey-toast' });
                            } else {
                              toast.error("❌ Failed to delete card");
                            }

                          }
                        }}

                        title="Delete Card"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "add" && (
          <div className="ac-add-section">
            <div className="ac-offers-header" style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1e3a8a', margin: '0 0 8px' }}>Find great offers tailored to your payment options</h2>
              <p style={{ color: '#64748b', fontSize: '15px' }}>Add your bank or card name—even if it's not listed! 🏢 💳</p>
            </div>

            <div className="ac-form-card">
              <div className="ac-field">
                <label className="ac-label">Card Type</label>
                <div className="ac-type-toggle">
                  <button className={cardType === "credit" ? "ac-type-btn active" : "ac-type-btn"} onClick={() => { setCardType("credit"); setCardName(""); setSearch(""); }}>Credit Card</button>
                  <button className={cardType === "debit" ? "ac-type-btn active" : "ac-type-btn"} onClick={() => { setCardType("debit"); setCardName(""); setSearch(""); }}>Debit Card</button>
                </div>
              </div>

              <div className="ac-field">
                <label className="ac-label">Bank Name</label>
                <div className="card-search-container has-input-icon">
                  <span className="search-input-icon">🏦</span>
                  <input
                    className="ac-input with-icon"
                    placeholder="Search bank"
                    value={bankName || search}
                    onChange={(e) => { setSearch(e.target.value); setShowDropdown(true); setBankName(""); }}
                    onFocus={() => setShowDropdown(true)}
                  />
                  {showDropdown && (
                    <div className="card-dropdown">
                      <div className="dropdown-header">
                        <span>Select Bank</span>
                        <span className="dropdown-close" onClick={() => setShowDropdown(false)}>×</span>
                      </div>
                      {search && (
                        <div className="card-option manual-add" onClick={() => { setBankName(search); setShowDropdown(false); setSearch(""); }}>
                          <span className="add-icon">➕</span>
                          <div className="card-title">Add "{search}"</div>
                        </div>
                      )}
                      {mergedBanks.filter(b => b.toLowerCase().includes(search.toLowerCase())).map((bank, index) => (
                        <div key={index} className="card-option" onClick={() => { setBankName(bank); setShowDropdown(false); setSearch(""); }}>
                          {bank}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="ac-field">
                <label className="ac-label">Card Name</label>
                <div className="card-search-container has-input-icon">
                  <span className="search-input-icon">💳</span>
                  <input
                    className="ac-input with-icon"
                    placeholder="Search card"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setShowDropdown(true); }}
                    onFocus={() => setShowDropdown(true)}
                  />
                  {showDropdown && (
                    <div className="card-dropdown">
                      <div className="dropdown-header">
                        <span>Select Card</span>
                        <span className="dropdown-close" onClick={() => setShowDropdown(false)}>×</span>
                      </div>
                      {search && (
                        <div className="card-option manual-add" onClick={() => { setCardName(search); setShowDropdown(false); setSearch(""); }}>
                          <span className="add-icon">➕</span>
                          <div className="card-title">Add "{search}"</div>
                        </div>
                      )}
                      {filteredCards.map((card: any, index: number) => (
                        <div key={index} className="card-option" onClick={() => { setCardName(card.cardName); setCardType(card.cardType.toLowerCase()); setNetwork(card.network); setSearch(card.cardName); setShowDropdown(false); }}>
                          <div>{card.cardName}</div>
                          <div className="card-sub">{card.bankName} • {card.cardType}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="ac-field">
                <label className="ac-label">Card Network</label>
                <div className="ac-network-grid">
                  {["VISA", "MASTERCARD", "RUPAY", "AMEX"].map(n => (
                    <button key={n} className={network === n ? "ac-network-btn active" : "ac-network-btn"} onClick={() => setNetwork(n)}>{n}</button>
                  ))}
                </div>
              </div>

              <button className={`ac-submit-btn ${loading ? 'disabled' : ''}`} onClick={handleAddCard}>
                {loading ? <div className="ac-spinner white"></div> : "Add Card"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddCardPage;


