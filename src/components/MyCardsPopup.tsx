import React, { useState, useEffect, useRef } from "react";
import "../css/MyCards.css";
import { useUserCards } from "../context/UserCardContext";
import { useAuth } from "../context/AuthContext";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const MyCardsPopup: React.FC<Props> = ({ isOpen, onClose }) => {
  const { uid } = useAuth();
  const { cards, banks, cardList, fetchCards, addCard, deleteCard } = useUserCards();

  const [activeTab, setActiveTab] = useState<"cards" | "add">("cards");
  const [cardType, setCardType] = useState<"credit" | "debit" | "">("credit");
  const [bankName, setBankName] = useState("");
  const [cardName, setCardName] = useState("");
  const [network, setNetwork] = useState("");

  const [bankSearch, setBankSearch] = useState("");
  const [cardSearch, setCardSearch] = useState(""); 

  const [showBankDropdown, setShowBankDropdown] = useState(false);
  const [showCardDropdown, setShowCardDropdown] = useState(false);
  
  
  const dropdownRef = useRef<any>(null);

  useEffect(() => {
    if (isOpen) {
      fetchCards();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: any) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowBankDropdown(false);
        setShowCardDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Merge API banks with user's saved card banks for suggestions
  const mergedBanks = Array.from(new Set([
    ...banks,
    ...cards.map(c => c.bankName)
  ]));

  const filteredCards = [...cardList, ...cards].filter((card: any) => {
    let bankMatch = true;
    if (bankName)
      bankMatch =
        card.bankName.toLowerCase().trim() ===
        bankName.toLowerCase().trim();

    return (
      bankMatch &&
      card.cardName.toLowerCase().includes(cardSearch.toLowerCase())
    );
  });

  let networks = [
    { name: "VISA", img: "https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/visa.jpg" },
    { name: "MASTERCARD", img: "https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/mastercard.jpg" },
    { name: "RUPAY", img: "https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/rupay.jpg" },
    { name: "AMEX", img: "https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/amex.jpg" }
  ];

  const handleAddCard = async () => {
    if (!bankSearch || !cardSearch || !network) {
      alert("Please fill all fields");
      return;
    }
    try {
      if (!uid) {
        alert("❌ Please login to add a card");
        return;
      }
      await addCard({
        uid: uid,
        paymentMethod: {
          pmtType: cardType + " card",
          network: network.toLowerCase(),
          cardName: cardName || cardSearch,
          bankName: bankName || bankSearch,
          walletType: null,
          upiType: null
        }
      });
      alert("✅ Card added successfully");
      setBankName("");
      setNetwork("");
      setBankSearch("");
      setCardSearch("");
      setActiveTab("cards");
    } catch (error) {
      alert("❌ Failed to add card");
    }
  };

  return (
    <>
      {isOpen && (
        <div className="mycards-overlay">
          <div className="mycards-modal" ref={dropdownRef}>

            {/* HEADER */}
            <div className="mycards-header">
              <h2>My Cards</h2>
              <div className="mycards-close-btn" onClick={onClose}>×</div>
            </div>

            {/* TABS */}
            <div className="mycards-tabs">
              <div
                className={`tab ${activeTab === "cards" ? "active" : ""}`}
                onClick={() => setActiveTab("cards")}
              >
                My Cards ({cards.length})
              </div>
              <div
                className={`tab ${activeTab === "add" ? "active" : ""}`}
                onClick={() => setActiveTab("add")}
              >
                Add New Card
              </div>
            </div>

            <div className="mycards-content">
              {activeTab === "cards" && (
                <div className="saved-cards-list">
                  {cards.length === 0 ? (
                    <p className="no-cards-msg">No cards saved</p>
                  ) : (
                    cards.map((card: any, index: number) => {
                      // Helper to generate dynamic colors for manual bank avatars
                      const getAvatarStyle = (name: string) => {
                        const palettes = [
                          { bg: "#f0f9ff", color: "#0369a1" }, // Blue
                          { bg: "#f0fdf4", color: "#15803d" }, // Green
                          { bg: "#fff7ed", color: "#c2410c" }, // Orange
                          { bg: "#f5f3ff", color: "#6d28d9" }, // Purple
                          { bg: "#fff1f2", color: "#be123c" }, // Rose
                          { bg: "#f0fdfa", color: "#0f766e" }, // Teal
                        ];
                        // Deterministic pick based on first char code
                        const charCode = name ? name.charCodeAt(0) : 0;
                        return palettes[charCode % palettes.length];
                      };
                      
                      const avatarStyle = getAvatarStyle(card.bankName);

                      return (
                        <div key={index} className="saved-card-item">
                          {card.bankImage ? (
                            <img src={card.bankImage} alt={card.bankName} className="saved-card-bank-logo" />
                          ) : (
                            <div 
                              className="saved-card-avatar-fallback" 
                              style={{ backgroundColor: avatarStyle.bg, color: avatarStyle.color, borderColor: avatarStyle.color + "20" }}
                            >
                              {card.bankName ? card.bankName.charAt(0).toUpperCase() : "?"}
                            </div>
                          )}
                          <div className="saved-card-details">
                            <div className="saved-card-bank-name">{card.bankName}</div>
                            <div className="saved-card-name">{card.cardName}</div>
                            <div className="saved-card-meta">{card.pmtType} • {card.network}</div>
                          </div>
                          <button
                            className="saved-card-delete-btn"
                            onClick={() => {
                              if (window.confirm("Are you sure you want to delete this card?")) {
                                deleteCard(card);
                              }
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {activeTab === "add" && (
                <div className="add-card-section">
                  <div className="add-card-info-header">
                    <h3>Find great offers tailored to your payment options</h3>
                    <p>Add your bank or card name—even if it's not listed! 🏢 💳</p>
                  </div>

                  <div className="add-card-form">
                    <div className="form-group">
                      <label>Card Type</label>
                      <div className="card-type-toggle">
                        <div 
                          className={cardType === "credit" ? "type-btn active" : "type-btn"} 
                          onClick={() => { 
                            if (cardType === "credit") {
                              setCardType(""); 
                            } else {
                              setCardType("credit"); setNetwork(""); setBankName(""); 
                            }
                          }}
                        >
                          Credit
                        </div>
                        <div 
                          className={cardType === "debit" ? "type-btn active" : "type-btn"} 
                          onClick={() => { 
                            if (cardType === "debit") {
                              setCardType("");
                            } else {
                              setCardType("debit"); setNetwork(""); setBankName(""); 
                            }
                          }}
                        >
                          Debit
                        </div>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Bank Name</label>
                      <div className="card-search-container has-input-icon">
                        <span className="search-input-icon">🏦</span>
                        <input 
                          type="text" 
                          placeholder="Search bank (e.g., HDFC Bank)" 
                          className="with-icon" 
                          value={bankSearch} 
                          onChange={(e) => { setBankSearch(e.target.value); setShowBankDropdown(true); }} 
                          onClick={() => setShowBankDropdown(!showBankDropdown)} 
                        />
                        {showBankDropdown && (
                          <div className="card-dropdown">
                            <div className="dropdown-header">
                              <span>Select Bank</span>
                              <span className="dropdown-close" onClick={() => setShowBankDropdown(false)}>×</span>
                            </div>
                            {bankSearch && (
                              <div className="card-option manual-add" onClick={() => { setBankName(bankSearch); setShowBankDropdown(false); }}>
                                <div className="card-row">
                                  <span className="add-icon">➕</span>
                                  <div className="card-title">Add "{bankSearch}"</div>
                                </div>
                              </div>
                            )}
                            {mergedBanks.filter(b => b.toLowerCase().includes(bankSearch.toLowerCase())).map((bank, i) => (
                              <div key={i} className="card-option" onClick={() => { setBankName(bank); setBankSearch(bank); setShowBankDropdown(false); }}>
                                <div className="card-row">
                                  <img src={cardList.find((c: any) => c.bankName === bank)?.bankImage} className="bank-logo" />
                                  <div className="card-title">{bank}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Card Name</label>
                      <div className="card-search-container has-input-icon">
                        <span className="search-input-icon">💳</span>
                        <input 
                          type="text" 
                          placeholder="Search card (e.g., Regalia Credit Card)" 
                          className="with-icon" 
                          value={cardSearch} 
                          onChange={(e) => { setCardSearch(e.target.value); setShowCardDropdown(true); }} 
                          onClick={() => setShowCardDropdown(!showCardDropdown)}
                        />
                        {showCardDropdown && (
                          <div className="card-dropdown">
                            <div className="dropdown-header">
                              <span>Select Card</span>
                              <span className="dropdown-close" onClick={() => setShowCardDropdown(false)}>×</span>
                            </div>
                            {cardSearch && (
                              <div className="card-option manual-add" onClick={() => setShowCardDropdown(false)}>
                                <div className="card-row">
                                  <span className="add-icon">➕</span>
                                  <div className="card-title">Add "{cardSearch}"</div>
                                </div>
                              </div>
                            )}
                            {filteredCards.map((card: any, i: number) => (
                              <div key={i} className="card-option" onClick={() => {
                                setCardName(card.cardName); setCardSearch(card.cardName);
                                setNetwork(card.network.toUpperCase()); setCardType(card.cardType.toLowerCase() as any);
                                setBankName(card.bankName); setBankSearch(card.bankName); setShowCardDropdown(false);
                              }}>
                                <div className="card-row">
                                  <img src={card.bankImage} className="bank-logo" />
                                  <div className="card-text">
                                    <div className="card-title">{card.cardName}</div>
                                    <div className="card-sub">{card.cardType} • {card.network}</div>
                                  </div>
                                  <img src={card.networkImage} className="network-logo" />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Card Network</label>
                      <div className="network-row">
                        {networks.map((n) => (
                          <div 
                            key={n.name} 
                            className={network === n.name ? "network active" : "network"} 
                            onClick={() => {
                              if (network === n.name) {
                                setNetwork("");
                              } else {
                                setNetwork(n.name);
                              }
                            }}
                          >
                            <img src={n.img} />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="addcard-actions">
                      <button className="addcard-button" onClick={handleAddCard}>Add Card</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MyCardsPopup;
