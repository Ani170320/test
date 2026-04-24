import React, { createContext, useContext, useEffect, useState } from "react";
import HomeService from "../services/HomeService";
import { useAuth } from "./AuthContext";

interface UserCard {
  cardName: string;
  pmtType: string;
  network: string;
  bankName: string;
  id: number;
}

interface UserCardContextType {
  cards: UserCard[];
  banks: string[];
  cardList: any[];
  fetchCards: () => Promise<void>;
  addCard: (card: any) => Promise<void>;
  deleteCard: (card: any) => Promise<boolean>;
  getFilteredBanks: (cardType: string, network: string) => string[];
}

const UserCardContext = createContext<UserCardContextType | null>(null);

export const UserCardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cards, setCards] = useState<UserCard[]>([]);
  const [banks, setBanks] = useState<string[]>([]);
  const [cardList, setCardList] = useState<any[]>([]);
  const { user, uid } = useAuth();

  const fetchCards = async () => {
    try {
      console.log("user:", user);

      // 🔹 1. GET CARD LIST
      const response = await HomeService.getCardList({});
      console.log("cardList API resp:", response);

      const cardListData = response?.cardList || response?.data || [];

      setCardList(cardListData);

      let bankSet = new Set<string>();
      cardListData.forEach((card: any) => {
        if (card.bankName) {
          bankSet.add(card.bankName);
        }
      });

      setBanks(Array.from(bankSet));

      // 🔹 2. GET USER SAVED CARDS
      if (!uid) {
        setCards([]);
        return;
      }
      
      const userResp = await HomeService.getPaymentMethods({
        uid: uid,
      });

      console.log("user saved cards:", userResp);

      const rawCards =
        userResp?.payment_methods ||
        userResp?.paymentMethods ||
        [];

      const formattedCards = rawCards.map((card: any) => {
        const matchingCard = cardListData.find(
          (c: any) => c.bankName === card.bank_name
        );
        return {
          id: card.user_pmt_id,
          cardName: card.card_name,
          pmtType: card.pmt_type,
          network: card.network,
          bankName: card.bank_name,
          bankImage: matchingCard?.bankImage || "",
        };
      });

      setCards(formattedCards);

    } catch (error) {
      console.error("Error:", error);
    }
  };

  const getFilteredBanks = (cardType: string, network: string) => {
    let filtered = cardList.filter((card: any) => {
      let typeMatch = true;
      let networkMatch = true;

      if (cardType) {
        typeMatch = card.cardType.toLowerCase() === cardType;
      }

      if (network) {
        networkMatch = card.network.toUpperCase() === network;
      }

      return typeMatch && networkMatch;
    });

    let bankSet = new Set<string>();

    filtered.forEach((card: any) => {
      if (card.bankName) {
        bankSet.add(card.bankName);
      }
    });

    return Array.from(bankSet);
  };

  // ✅ FIXED ADD CARD
  const addCard = async (payload: any) => {
    try {
      await HomeService.addPaymentMethod(payload);

      await fetchCards(); // refresh after add

    } catch (error) {
      console.error("Error adding card:", error);
    }
  };

  // ✅ FIXED DELETE CARD (INSTANT UI UPDATE)
  const deleteCard = async (card: any) => {
    try {
      if (!uid) return false;
      
      console.log("CARD SENT FOR DELETE:", card);

      let payload = {
        uid: uid,
        user_pmt_id: card.id, // Explicitly send the ID
        paymentMethod: {
          pmtType: card.pmtType, // Keep the full type (e.g. "credit card")
          network: card.network,
          cardName: card.cardName,
          bankName: card.bankName,
          walletType: null,
          upiType: null
        }
      };

      console.log("DELETE PAYLOAD:", payload);

      let res = await HomeService.deletePaymentMethod(payload);

      console.log("DELETE RESPONSE:", res);

      // 🔥 IMPORTANT: update UI immediately
      let updatedCards = cards.filter((c) => c.id !== card.id);
      setCards(updatedCards);

      return true;

    } catch (error) {
      console.error("Error deleting card:", error);
      return false;
    }
  };

  useEffect(() => { 
    if (uid) {
      fetchCards();
    } else {
      setCards([]); // Clear cards on logout or if no user
    }
  }, [uid]);

  return (
    <UserCardContext.Provider
      value={{
        cards,
        banks,
        cardList,
        fetchCards,
        addCard,
        deleteCard,
        getFilteredBanks,
      }}
    >
      {children}
    </UserCardContext.Provider>
  );
};

export const useUserCards = () => {
  const context = useContext(UserCardContext);

  if (!context) {
    return {
      cards: [],
      banks: [],
      cardList: [],
      fetchCards: async () => {},
      addCard: async () => {},
      deleteCard: async () => false,
      getFilteredBanks: () => [],
    };
  }

  return context;
};


