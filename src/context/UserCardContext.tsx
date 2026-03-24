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
   deleteCard: (id: number) => Promise<void>;
  getFilteredBanks: (cardType: string, network: string) => string[];
}

const UserCardContext = createContext<UserCardContextType | null>(null);

export const UserCardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cards, setCards] = useState<UserCard[]>([]);
  const [banks, setBanks] = useState<string[]>([]);
  const [cardList, setCardList] = useState<any[]>([]);
  const { user } = useAuth();

  const fetchCards = async () => {
    try {
      console.log("user:", user);

      // 🔹 1. GET CARD LIST (for dropdown)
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
      let uidToUse = user?.uid || "test-user";

      const userResp = await HomeService.getPaymentMethods({
        uid: uidToUse,
      });

      console.log("user saved cards:", userResp);

      // ✅ 🔥 FIXED MAPPING HERE
      const rawCards =
        userResp?.payment_methods ||
        userResp?.paymentMethods ||
        [];

      const formattedCards = rawCards.map((card: any) => ({
        cardName: card.card_name,
        pmtType: card.pmt_type,
        network: card.network,
        bankName: card.bank_name,
      }));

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

  const addCard = async (payload: any) => {
    try {
      await HomeService.addPaymentMethod(payload);

      await fetchCards(); // refresh after add

    } catch (error) {
      console.error("Error adding card:", error);
    }
  };

 const deleteCard = async (index: number) => {
  try {
    let updatedCards = [...cards];
    updatedCards.splice(index, 1);
    setCards(updatedCards);
  } catch (error) {
    console.error("Error deleting card:", error);
  }
};

  useEffect(() => { 
    fetchCards();
  }, []);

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
      deleteCard: async () => {},
      getFilteredBanks: () => [],
    };
  }

  return context;
};