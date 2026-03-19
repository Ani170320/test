import React, { useState } from "react";
import "../css/AddCardPage.css";
import { useAuth } from "../context/AuthContext";
import { useUserCards } from "../context/UserCardContext";

const AddCardPage: React.FC = () => {
  const { user } = useAuth();
  const { cards, banks, cardList, addCard } = useUserCards();

  const uid = user?.uid;

  const [activeTab, setActiveTab] = useState("add");
  const [cardType, setCardType] = useState("credit");
  const [network, setNetwork] = useState("");
  const [bankName, setBankName] = useState("");
  const [cardName, setCardName] = useState("");
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  // ✅ FINAL SAFE FILTER (handles all cases)
  const filteredCards = cardList.filter((card: any) => {
    return (
      bankName &&
      card.bankName === bankName &&
      card.cardType.toLowerCase().trim() === cardType.toLowerCase().trim() &&
      card.cardName.toLowerCase().includes(search.toLowerCase())
    );
  });

  // ✅ DEBUG (remove later)
  console.log("bankName:", bankName);
  console.log("cardType:", cardType);
  console.log("filteredCards:", filteredCards);

  const handleAddCard = async () => {
    if (!uid) {
      alert("User not logged in");
      return;
    }

    if (!bankName || !cardName || !network) {
      alert("Fill all fields");
      return;
    }

    try {
      setLoading(true);

      await addCard({
        bank_name: bankName,
        card_name: cardName,
        card_type: cardType,
        network: network
      });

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
    <div className="addcard-overlay">
      <div className="addcard-modal">
        <h2>My Cards</h2>

        {/* TABS */}
        <div className="addcard-tabs">
          <div
            className={activeTab === "cards" ? "tab active" : "tab"}
            onClick={() => setActiveTab("cards")}
          >
            My Cards ({cards.length})
          </div>

          <div
            className={activeTab === "add" ? "tab active" : "tab"}
            onClick={() => setActiveTab("add")}
          >
            Add New Card
          </div>
        </div>

        {/* MY CARDS */}
        {activeTab === "cards" && (
          <div className="cards-row">
            {cards.length === 0 ? (
              <p>No cards added yet.</p>
            ) : (
              cards.map((card: any, index: number) => (
                <div key={index} className="card-box">
                  <div className="card-top">
                    <span>{card?.network || "-"}</span>
                  </div>

                  <div className="card-bottom">
                    <span>{card?.cardName || "-"}</span>
                    <span>{card?.cardType || "-"} card</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ADD CARD */}
        {activeTab === "add" && (
          <>
            {/* BANK */}
            <select
              value={bankName}
              onChange={(e) => {
                setBankName(e.target.value);
                setCardName("");
                setSearch("");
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

            {/* CARD TYPE BUTTONS */}
            <div className="card-type-container">
              <button
                className={cardType === "credit" ? "active" : ""}
                onClick={() => {
                  setCardType("credit");
                  setCardName("");
                  setSearch("");
                }}
              >
                Credit Card
              </button>

              <button
                className={cardType === "debit" ? "active" : ""}
                onClick={() => {
                  setCardType("debit");
                  setCardName("");
                  setSearch("");
                }}
              >
                Debit Card
              </button>
            </div>

            {/* SEARCH + DROPDOWN */}
            <div className="card-search-container">
              <input
                placeholder="Search card (e.g. ICICI Platinum)"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
              />

              {showDropdown && bankName && (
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
                        <div className="card-icon">💳</div>

                        <div>
                          <div>{card.cardName}</div>
                          <div className="card-sub">
                            {card.bankName} • {card.cardType}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* ADD BUTTON */}
            <button onClick={handleAddCard}>
              {loading ? "Adding..." : "Add Card"}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default AddCardPage; 