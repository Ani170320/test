import React, { useState } from "react";
import "../css/MyCards.css";
import { useUserCards } from "../context/UserCardContext";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const MyCardsPopup: React.FC<Props> = ({ isOpen, onClose }) => {
  const { cards, banks, cardList, addCard } = useUserCards();

  const [activeTab, setActiveTab] = useState<"cards" | "add">("cards");

  const [cardType, setCardType] = useState<"credit" | "debit">("credit");
  const [bankName, setBankName] = useState("");
  const [cardName, setCardName] = useState("");
  const [network, setNetwork] = useState("");

  const [search, setSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  if (!isOpen) return null;

  // ✅ FINAL FILTER (TYPE + BANK + SEARCH)
  const filteredCards = cardList.filter((card: any) => {
    return (
      bankName &&
      cardType &&
      card.bankName.toLowerCase().trim() === bankName.toLowerCase().trim() &&
      card.cardType.toLowerCase() === cardType &&
      card.cardName.toLowerCase().includes(search.toLowerCase())
    );
  });

  const handleAddCard = async () => {
    if (!bankName || !cardName || !network) {
      alert("Please fill all fields");
      return;
    }

    try {
      await addCard({
        bank_name: bankName,
        card_name: cardName,
        card_type: cardType,
        network: network,
      });

      // reset
      setBankName("");
      setCardName("");
      setNetwork("");
      setSearch("");

      setActiveTab("cards");

    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="mycards-overlay">
      <div className="mycards-modal">

        {/* Header */}
        <div className="mycards-header">
          <h2>My Cards</h2>
          <span onClick={onClose} style={{ cursor: "pointer" }}>×</span>
        </div>

        {/* Tabs */}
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

        {/* MY CARDS */}
        {activeTab === "cards" && (
          <div className="cards-row">
            {cards.length === 0 ? (
              <div className="no-cards-box">
                No cards added yet.
              </div>
            ) : (
              cards.map((card: any, index: number) => (
                <div key={index} className="card-box">
                  <div className="card-top">
                    <span>{card.network}</span>
                  </div>

                  <div className="card-bottom">
                    <span>{card.cardName}</span>
                    <span>{card.cardType}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ADD CARD */}
        {activeTab === "add" && (
          <>
            {/* ✅ STEP 1: CARD TYPE (TOP) */}
            <div className="form-group">
              <label>Card Type</label>

              <div className="card-type-toggle">
                <div
                  className={cardType === "credit" ? "type-btn active" : "type-btn"}
                  onClick={() => {
                    setCardType("credit");
                    setSearch("");
                    setCardName("");
                    setNetwork("");
                  }}
                >
                  Credit Card
                </div>

                <div
                  className={cardType === "debit" ? "type-btn active" : "type-btn"}
                  onClick={() => {
                    setCardType("debit");
                    setSearch("");
                    setCardName("");
                    setNetwork("");
                  }}
                >
                  Debit Card
                </div>
              </div>
            </div>

            {/* ✅ STEP 2: BANK */}
            <div className="form-group">
              <label>Bank Name</label>
              <select
                value={bankName}
                onChange={(e) => {
                  setBankName(e.target.value);
                  setSearch("");
                  setCardName("");
                  setNetwork("");
                }}
              >
                <option value="">Select Bank</option>
                {banks.map((bank, index) => (
                  <option key={index} value={bank}>
                    {bank}
                  </option>
                ))}
              </select>
            </div>

            {/* ✅ STEP 3: CARD SEARCH */}
            <div className="form-group">
              <label>Card Name</label>

              <div className="card-search-container">
                <input
                  type="text"
                  placeholder="Search card"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setShowDropdown(true);
                  }}
                  onFocus={() => setShowDropdown(true)}
                />

                {bankName && showDropdown && (
                  <div className="card-dropdown">
                    {filteredCards.length === 0 ? (
                      <div className="no-data">No cards found</div>
                    ) : (
                      filteredCards.map((card: any, index: number) => (
                        <div
                          key={index}
                          className="card-option"
                          onClick={() => {
                            setCardName(card.cardName);
                            setCardType(card.cardType.toLowerCase());
                            setNetwork(card.network);
                            setSearch(card.cardName);
                            setShowDropdown(false);
                          }}
                        >
                          <div>{card.cardName}</div>
                          <div className="card-sub">
                            {card.cardType} • {card.network}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* ✅ AUTO FILLED */}
            <div className="form-group">
              <label>Card Type</label>
              <input value={cardType} readOnly />
            </div>

            <div className="form-group">
              <label>Network</label>
              <input value={network} readOnly />
            </div>

            {/* BUTTON */}
            <button className="addcard-button" onClick={handleAddCard}>
              Add Card
            </button>
          </>
        )}

      </div>
    </div>
  );
};

export default MyCardsPopup;