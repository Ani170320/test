import React, { createContext, useContext, useEffect, useState } from "react";
import HomeService from "../services/HomeService";
import { useAuth } from "./AuthContext";

interface UserCard {
  cardName: string;
  cardType: string;
  network: string;
}

interface UserCardContextType {
  cards: UserCard[];
  banks: string[];
  cardList: any[]; // ✅ ADD THIS
  fetchCards: () => Promise<void>;
  addCard: (card: any) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
}

const UserCardContext = createContext<UserCardContextType | null>(null);

export const UserCardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cards, setCards] = useState<UserCard[]>([]);
  const [banks, setBanks] = useState<string[]>([]);
  const [cardList, setCardList] = useState<any[]>([]); // ✅ ADD THIS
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

      setCards([]);

    } catch (error) {
      console.error("Error:", error);
    }
  };

  const addCard = async (card: any) => {
    if (!user?.uid) return;

    try {
      await HomeService.addCard({
        uid: user.uid,
        ...card,
      });

      setCards((prev) => [
        ...prev,
        {
          cardName: card.card_name,
          cardType: card.card_type,
          network: card.network,
        },
      ]);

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
    <UserCardContext.Provider value={{ cards, banks, cardList, fetchCards, addCard, deleteCard }}>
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
      cardList: [], // ✅ ADD DEFAULT
      fetchCards: async () => {},
      addCard: async () => {},
      deleteCard: async () => {},
    };
  }

  return context;
};