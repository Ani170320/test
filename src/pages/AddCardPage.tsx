import React, { useState } from "react";
import "../css/AddCardPage.css";
import { useAuth } from "../context/AuthContext";
import { useUserCards } from "../context/UserCardContext";

const AddCardPage: React.FC = () => {
  const { uid } = useAuth();
  const { cards, banks, cardList, addCard, fetchCards } = useUserCards();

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
      alert("❌ Please login to add a card");
      return;
    }

    const finalBank = bankName || search;
    const finalCard = cardName || search;

    if (!finalBank || !finalCard || !network) {
      alert("Fill all fields");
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

      // ✅ Correct refresh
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
    <div className="addcard-overlay">
      <div className="addcard-modal">
        <h2>My Cards</h2>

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

        {/* ✅ MY CARDS */}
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
                    <span>{card?.pmtType || "-"}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ✅ ADD CARD */}
        {activeTab === "add" && (
          <>
            {/* BANK */}
            <div className="card-search-container">
              <input
                placeholder="Search bank"
                value={bankName || search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setShowDropdown(true);
                  setBankName(""); // Clear canonical on type
                }}
                onFocus={() => setShowDropdown(true)}
              />

              {showDropdown && (
                <div className="card-dropdown">
                  {/* ➕ Manual Entry Option */}
                  {search && (
                    <div
                      className="card-option"
                      onClick={() => {
                        setBankName(search);
                        setShowDropdown(false);
                        setSearch("");
                      }}
                    >
                      <span>➕</span>
                      <div>Add "{search}"</div>
                    </div>
                  )}

                  {mergedBanks
                    .filter(b => b.toLowerCase().includes(search.toLowerCase()))
                    .map((bank, index) => (
                      <div
                        key={index}
                        className="card-option"
                        onClick={() => {
                          setBankName(bank);
                          setShowDropdown(false);
                          setSearch("");
                        }}
                      >
                        {bank}
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* CARD TYPE */}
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

            {/* SEARCH */}
            <div className="card-search-container">
              <input
                placeholder="Search card"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
              />

              {showDropdown && (
                <div className="card-dropdown">
                  {/* ➕ Manual Entry Option */}
                  {search && (
                    <div
                      className="card-option"
                      onClick={() => {
                        setCardName(search);
                        setShowDropdown(false);
                        setSearch("");
                      }}
                    >
                      <span>➕</span>
                      <div>Add "{search}"</div>
                    </div>
                  )}

                  {filteredCards.length === 0 && !search ? (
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

            {/* BUTTON */}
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