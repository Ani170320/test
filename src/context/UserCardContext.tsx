import React, { createContext, useContext, useEffect, useState } from "react";
import HomeService from "../services/HomeService";
import { useAuth } from "./AuthContext";

interface UserCard {
  cardName: string;
  cardType: string;
  network: string;
  bankName: string; // ✅ FIX ADDED
}

interface UserCardContextType {
  cards: UserCard[];
  banks: string[];
  cardList: any[];
  fetchCards: () => Promise<void>;
  addCard: (card: any) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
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
      const response = await HomeService.getCardList({});

      const cardListData = response?.cardList || [];

      setCardList(cardListData);

      let bankSet = new Set<string>();

      cardListData.forEach((card: any) => {
        if (card.bankName) {
          bankSet.add(card.bankName);
        }
      });

      setBanks(Array.from(bankSet));

      // ❌ REMOVED setCards([])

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

  const addCard = async (card: any) => {
    if (!user?.uid) return;

    try {
      await HomeService.addCard({
        uid: user.uid,
        ...card,
      });

      // ✅ FIX: Refresh from backend
      await fetchCards();

    } catch (error) {
      console.error("Error adding card:", error);
    }
  };

  const deleteCard = async (id: string) => {
    console.log("Delete API not connected yet:", id);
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