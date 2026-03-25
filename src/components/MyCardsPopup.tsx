import React, { useState, useEffect, useRef } from "react";
import "../css/MyCards.css";
import { useUserCards } from "../context/UserCardContext";

const TEST_UID = "test-user"; // ✅ SAME UID FOR ADD + FETCH

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const MyCardsPopup: React.FC<Props> = ({ isOpen, onClose }) => {
  const { cards, cardList, addCard, getFilteredBanks,deleteCard } = useUserCards();

  const [activeTab, setActiveTab] = useState<"cards" | "add">("cards");
  const [cardType, setCardType] = useState<"credit" | "debit">("credit");
  const [bankName, setBankName] = useState("");
  const [cardName, setCardName] = useState("");
  const [network, setNetwork] = useState("");

  const [bankSearch, setBankSearch] = useState("");
  const [cardSearch, setCardSearch] = useState(""); 

  const [showBankDropdown, setShowBankDropdown] = useState(false);
  const [showCardDropdown, setShowCardDropdown] = useState(false);
  

  const dropdownRef = useRef<any>(null);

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

  const filteredCards = cardList.filter((card: any) => {
    let typeMatch = true;
    let networkMatch = true;
    let bankMatch = true;

    if (cardType) typeMatch = card.cardType.toLowerCase() === cardType;
    if (network) networkMatch = card.network.toUpperCase() === network;
    if (bankName)
      bankMatch =
        card.bankName.toLowerCase().trim() ===
        bankName.toLowerCase().trim();

    return (
      typeMatch &&
      networkMatch &&
      bankMatch &&
      card.cardName.toLowerCase().includes(cardSearch.toLowerCase())
    );
  });

  let filteredBanks = getFilteredBanks(cardType, network);

  let networks = [
    { name: "VISA", img: "https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/visa.jpg" },
    { name: "MASTERCARD", img: "https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/mastercard.jpg" },
    { name: "RUPAY", img: "https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/rupay.jpg" },
    { name: "AMEX", img: "https://hisaveb2cimages.s3.ap-south-1.amazonaws.com/ref/amex.jpg" }
  ];

  // ✅ FIXED FUNCTION
  const handleAddCard = async () => {
    if (!bankName || !cardName || !network) {
      alert("Please fill all fields");
      return;
    }
try{
    await addCard({
      uid: TEST_UID, // ✅ SAME UID
      paymentMethod: {
        pmtType: cardType + " card",
        network: network.toLowerCase(),
        cardName: cardName,
        bankName: bankName,
        walletType: null,
        upiType: null
      }
    });
 alert("✅ Card added successfully");
    setBankName("");
    setCardName("");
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
              <span onClick={onClose}>×</span>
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
            </div> {/* ✅ NEW: SHOW CARDS */}
            {activeTab === "cards" && (
              <div className="saved-cards-list" style={{ marginTop: "20px", maxHeight: "400px", overflowY: "auto", paddingRight: "10px" }}>
                {cards.length === 0 ? (
                  <p>No cards saved</p>
                ) : (
                  cards.map((card: any, index: number) => (
                    <div
                      key={index}
                      className="saved-card-item"
                    >
                      {card.bankImage ? (
                        <img src={card.bankImage} alt={card.bankName} className="saved-card-bank-logo" />
                      ) : (
                        <div className="saved-card-bank-logo-placeholder"></div>
                      )}
                      
                      <div className="saved-card-details">
                        <div className="saved-card-bank-name">{card.bankName}</div>
                        <div className="saved-card-name">{card.cardName}</div>
                        <div className="saved-card-meta">
                          {card.pmtType} • {card.network}
                        </div>
                      </div>

                      <button
                        className="saved-card-delete-btn"
                        onClick={async () => {
                          const confirmDelete = window.confirm("Are you sure you want to delete this card?");
                          
                          if (confirmDelete) {
                            let success = await deleteCard(card);

                            if (success) {
                              // Card deleted successfully
                            } else {
                              alert("❌ Failed to delete card");
                            }
                          }
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === "add" && (
              <>
                {/* CARD TYPE */}
                <div className="form-group">
                  <label>Card Type</label>
                  <div className="card-type-toggle">
                    <div
                      className={cardType === "credit" ? "type-btn active" : "type-btn"}
                      onClick={() => {
                        setCardType("credit");
                        setNetwork("");
                        setBankName("");
                        setCardName("");
                      }}
                    >
                      Credit
                    </div>

                    <div
                      className={cardType === "debit" ? "type-btn active" : "type-btn"}
                      onClick={() => {
                        setCardType("debit");
                        setNetwork("");
                        setBankName("");
                        setCardName("");
                      }}
                    >
                      Debit
                    </div>
                  </div>
                </div>

                {/* NETWORK */}
                <div className="form-group">
                  <label>Card Network</label>
                  <div className="network-row">
                    {networks.map((n) => (
                      <div
                        key={n.name}
                        className={network === n.name ? "network active" : "network"}
                        onClick={() => {
                          setNetwork(n.name);
                          setBankName("");
                          setCardName("");
                        }}
                      >
                        <img src={n.img} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* BANK */}
                <div className="form-group">
                  <label>Bank Name</label>

                  <div className="card-search-container">
                    <input
                      type="text"
                      placeholder="Search bank"
                      value={bankSearch}
                      onChange={(e) => {
                        setBankSearch(e.target.value);
                        setShowBankDropdown(true);
                      }}
                      onFocus={() => setShowBankDropdown(true)}
                    />

                    {network && showBankDropdown && (
                      <div className="card-dropdown">
                        {filteredBanks.length === 0 ? (
                          <div className="no-data">No banks found</div>
                        ) : (
                          filteredBanks
                            .filter((b) =>
                              b.toLowerCase().includes(bankSearch.toLowerCase())
                            )
                            .map((bank, i) => {
                              let bankImg = cardList.find(
                                (c: any) => c.bankName === bank
                              )?.bankImage;

                              return (
                                <div
                                  key={i}
                                  className="card-option"
                                  onClick={() => {
                                    setBankName(bank);
                                    setBankSearch(bank);
                                    setShowBankDropdown(false);
                                  }}
                                >
                                  <div className="card-row">
                                    <img src={bankImg} className="bank-logo" />
                                    <div className="card-title">{bank}</div>
                                  </div>
                                </div>
                              );
                            })
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* CARD NAME */}
                <div className="form-group">
                  <label>Card Name</label>

                  <div className="card-search-container">
                    <input
                      type="text"
                      placeholder="Search card"
                      value={cardSearch}
                      onChange={(e) => {
                        setCardSearch(e.target.value);
                        setShowCardDropdown(true);
                      }}
                      onFocus={() => setShowCardDropdown(true)}
                    />

                    {bankName && network && showCardDropdown && (
                      <div className="card-dropdown">
                        {filteredCards.length === 0 ? (
                          <div className="no-data">No cards found</div>
                        ) : (
                          filteredCards.map((card: any, i: number) => (
                            <div
                              key={i}
                              className="card-option"
                              onClick={() => {
                                setCardName(card.cardName);
                                setCardSearch(card.cardName);
                                setShowCardDropdown(false);
                              }}
                            >
                              <div className="card-row">
                                <img src={card.bankImage} className="bank-logo" />
                                <div className="card-text">
                                  <div className="card-title">{card.cardName}</div>
                                  <div className="card-sub">
                                    {card.cardType} • {card.network}
                                  </div>
                                </div>
                                <img src={card.networkImage} className="network-logo" />
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <button className="addcard-button" onClick={handleAddCard}>
                  Add Card
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default MyCardsPopup;