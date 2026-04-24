import React, { useState, useEffect, useRef } from "react";
import "../css/MyCards.css";
import { useUserCards } from "../context/UserCardContext";
import { useAuth } from "../context/AuthContext";
import { FaTrash, FaHome } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';





interface Props {
  isOpen: boolean;
  initialTab?: "cards" | "add";
  onClose: () => void;
}

const ConfirmToast = ({ onConfirm, onCancel, message }: { onConfirm: () => void, onCancel: () => void, message: string }) => (
  <div className="confirm-toast-vessel">
    <p className="confirm-toast-msg">{message}</p>
    <div className="confirm-toast-actions">
      <button className="confirm-toast-btn delete" onClick={onConfirm}>Delete</button>
      <button className="confirm-toast-btn cancel" onClick={onCancel}>Cancel</button>
    </div>
  </div>
);

const MyCardsPopup: React.FC<Props> = ({ isOpen, initialTab, onClose }) => {
  const navigate = useNavigate();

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
      if (initialTab) {
        setActiveTab(initialTab);
      }
      // Lock background scroll
      document.body.style.overflow = "hidden";
    } else {
      // Restore background scroll
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen, initialTab]);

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
      toast.warn("⚠️ Please fill all fields");
      return;
    }


    try {
      if (!uid) {
        toast.error("❌ Please login to add a card");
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
      toast.success("✅ Card added successfully");
      setBankName("");

      setNetwork("");
      setBankSearch("");
      setCardSearch("");
      setActiveTab("cards");
    } catch (error) {
      toast.error("❌ Failed to add card");
    }



  };

  return (
    <>
      {isOpen && (
        <div className="mycards-overlay">
          <div className="mycards-modal" ref={dropdownRef}>

            {/* HEADER */}
            <div className="mycards-header">
              <div className="title-row">
                <h2>My Cards</h2>
                <div className="mycards-close-btn" onClick={onClose}>×</div>
              </div>

              {/* BANK BELT (ONLY FOR MY CARDS TAB) */}
              {activeTab === "cards" && (
                <div className="bank-belt-wrapper">
                  <div className="bank-belt-track">
                    {(() => {
                      const uniqueLogos = Array.from(new Set(
                        cardList
                          .map(c => c.bankImage)
                          .filter(img => img && img.trim() !== "" && !img.includes('default'))
                      )).slice(0, 10);

                      if (uniqueLogos.length === 0) return null;

                      const displayLogos = [...uniqueLogos, ...uniqueLogos, ...uniqueLogos];

                      return displayLogos.map((img, i) => (
                        <img key={i} src={img} alt="Bank" className="bank-belt-logo" />
                      ));
                    })()}
                  </div>
                </div>
              )}

              <div className="modal-home-bar left">
                <button 
                  className="mycards-home-btn-mention" 
                  onClick={() => { onClose(); navigate("/"); window.scrollTo(0, 0); }}
                  title="Return to Home"
                >
                  <FaHome /> <span>HOME</span>
                </button>

                {activeTab === "add" && (
                  <div className="home-bar-info">
                    <span className="home-bar-heading">Find great offers tailored to your payment options</span>
                  </div>
                )}
              </div>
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
                        <div key={index} className="saved-card-item-mobile">
                          {/* DELETE BUTTON - Top Corner */}
                          <button
                            className="card-delete-anchor"
                            onClick={() => {
                              toast.dismiss(); // Clear any existing toasts before showing new confirm
                              const toastId = toast(

                                <ConfirmToast
                                  message="Are you sure you want to delete this card?"
                                  onConfirm={async () => {
                                    toast.dismiss(toastId);
                                    const success = await deleteCard(card);
                                    if (success) {
                                      toast("🗑️ Card deleted successfully");
                                    } else {
                                      toast.error("❌ Failed to delete card");
                                    }


                                  }}
                                  onCancel={() => toast.dismiss(toastId)}
                                />,
                                {
                                  position: "top-center",
                                  autoClose: false,
                                  closeButton: false,
                                  className: "premium-confirm-toast"
                                }
                              );
                            }}



                          >
                            <FaTrash />
                          </button>

                          <div className="card-quad-layout">
                            {/* TOP LEFT: Card Name */}
                            <div className="quad-item tl">
                              <span className="quad-val">{card.cardName}</span>
                              <span className="quad-label">Card Name</span>
                            </div>

                            {/* TOP RIGHT: Bank Info */}
                            <div className="quad-item tr">
                              <div className="bank-sync-row">
                                {card.bankImage ? (
                                  <img src={card.bankImage} alt={card.bankName} className="quad-bank-logo" />
                                ) : (
                                  <div className="quad-bank-fallback">{card.bankName ? card.bankName.charAt(0) : "B"}</div>
                                )}
                              </div>
                              <span className="quad-label bank-label">{card.bankName}</span>
                            </div>

                            {/* BOTTOM LEFT: Card Type */}
                            <div className="quad-item bl">
                              <span className="quad-val">{card.pmtType}</span>
                              <span className="quad-label">Card Type</span>
                            </div>

                            {/* BOTTOM RIGHT: Network */}
                            <div className="quad-item br">
                              <div className="network-sync-row">
                                {networks.find(n => n.name.toLowerCase() === card.network.toLowerCase()) ? (
                                  <img
                                    src={networks.find(n => n.name.toLowerCase() === card.network.toLowerCase())?.img}
                                    alt={card.network}
                                    className="quad-network-logo"
                                  />
                                ) : (
                                  <span className="quad-val">{card.network}</span>
                                )}
                              </div>
                              <span className="quad-label">Card Network</span>
                            </div>
                          </div>
                        </div>

                      );
                    })
                  )}
                </div>
              )}

              {activeTab === "add" && (
                <div className="add-card-section">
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
                      <div className="label-row">
                        <label>Bank Name</label>
                        <span className="label-tip">Add your bank even if it's not listed 🏦</span>
                      </div>
                      <div className="card-search-container has-input-icon">
                        <span className="search-input-icon">🏦</span>
                        <input
                          type="text"
                          placeholder="Search bank (e.g., HDFC Bank)"
                          className="with-icon"
                          value={bankSearch}
                          onChange={(e) => {
                            setBankSearch(e.target.value);
                            setBankName(""); // Clear selected bank name when typing custom
                            setShowBankDropdown(true);
                            setShowCardDropdown(false);
                          }}
                          onClick={() => { setShowBankDropdown(!showBankDropdown); setShowCardDropdown(false); }}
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
                            {mergedBanks.filter(b => b.toLowerCase().includes(bankSearch.toLowerCase())).map((bank, i) => {
                              const bankImg = cardList.find((c: any) => c.bankName === bank)?.bankImage;
                              return (
                                <div key={i} className="card-option" onClick={() => { setBankName(bank); setBankSearch(bank); setShowBankDropdown(false); }}>
                                  <div className="card-row">
                                    {bankImg ? (
                                      <img src={bankImg} className="bank-logo" alt="" />
                                    ) : (
                                      <div className="bank-logo-fallback">{bank.charAt(0)}</div>
                                    )}
                                    <div className="card-title">{bank}</div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="form-group">
                      <div className="label-row">
                        <label>Card Name</label>
                        <span className="label-tip">Add your bank even if it's not listed 💳</span>
                      </div>
                      <div className="card-search-container has-input-icon">
                        <span className="search-input-icon">💳</span>
                        <input
                          type="text"
                          placeholder="Search card (e.g., Regalia Credit Card)"
                          className="with-icon"
                          value={cardSearch}
                          onChange={(e) => {
                            setCardSearch(e.target.value);
                            setCardName(""); // Clear selected card name when typing custom
                            setShowCardDropdown(true);
                            setShowBankDropdown(false);
                          }}
                          onClick={() => { setShowCardDropdown(!showCardDropdown); setShowBankDropdown(false); }}
                        />
                        {showCardDropdown && (
                          <div className="card-dropdown upward">
                            <div className="dropdown-header">
                              <span>Select Card</span>
                              <span className="dropdown-close" onClick={() => setShowCardDropdown(false)}>×</span>
                            </div>
                            {cardSearch && (
                              <div className="card-option manual-add" onClick={() => { setCardName(cardSearch); setShowCardDropdown(false); }}>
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
                                  {card.bankImage ? (
                                    <img src={card.bankImage} className="bank-logo" alt="" />
                                  ) : (
                                    <div className="bank-logo-fallback">{card.bankName.charAt(0)}</div>
                                  )}
                                  <div className="card-text">
                                    <div className="card-title">{card.cardName}</div>
                                    <div className="card-sub">{card.cardType} • {card.network}</div>
                                  </div>
                                  <img src={card.networkImage} className="network-logo" alt="" />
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
