  import React, { createContext, useContext, useEffect, useRef, useState } from "react";
  import { io, Socket } from "socket.io-client";
  import { useUserCards } from "../../context/UserCardContext";

  const API_BASE_URL = "https://jmiazr2sjf.ap-south-1.awsapprunner.com";

  interface Message {
    id: number;
    user: string;
    bot: string;
  }

  interface AiContextType {
    messages: Message[];
    loading: boolean;
    sendMessage: (text: string) => void; // ✅ updated
    clearChat: () => void;
  }

  const AiContext = createContext<AiContextType | null>(null);

  export const AiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const socketRef = useRef<Socket | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
  
    const { cards } = useUserCards();
  
    // helper to format cards for backend
    function formatCards(userCards: any[]) {
      let arr = [];
      for (let i = 0; i < userCards.length; i++) {
        let c = userCards[i];
        arr.push({
          bank: c.bankName,
          card_name: c.cardName,
          network: c.network,
          type: c.pmtType
        });
      }
      return JSON.stringify(arr);
    }

    useEffect(() => {
      socketRef.current = io(API_BASE_URL, {
        transports: ["polling", "websocket"],
        withCredentials: false
      });

      socketRef.current.on("chat response new line", (msg: string) => {
        const cleanedMsg = msg
          .replace(/\[\d+:\d+†.*?\]/g, "")
          .replace(/【.*?】/g, "")
          .replace(/\[\d+†.*?\]/g, "");

        setMessages(prev => {
          if (prev.length === 0) return prev;
          const updated = [...prev];
          const lastIndex = updated.length - 1;

          updated[lastIndex] = {
            ...updated[lastIndex],
            bot: updated[lastIndex].bot + cleanedMsg
          };

          return updated;
        });

        setLoading(false);
      });

      return () => {
        socketRef.current?.disconnect();
      };
    }, []);

    const sendMessage = (text: string) => { // ✅ updated
      if (!text.trim() || !socketRef.current) return;

      setLoading(true);

      const newId = Date.now();

      setMessages(prev => [
        ...prev,
        { id: newId, user: text, bot: "" }
      ]);

      // Check if prompt specifically asks for card-related info
      const cardKeywords = ["based on my cards", "for my cards", "my cards", "using my cards", "my card", "based on user cards", "compare my cards", "based on the cards"];
      const shouldSendCards = cardKeywords.some(keyword => text.toLowerCase().includes(keyword));
      let paymentMethods = (cards.length > 0 && shouldSendCards) ? formatCards(cards) : "[]";

      socketRef.current.emit("chat search", {
        who: "prelogin",
        data: text,
        payment_methods: paymentMethods
      });
    };

    const clearChat = () => setMessages([]);

    return (
      <AiContext.Provider value={{ messages, loading, sendMessage, clearChat }}>
        {children}
      </AiContext.Provider>
    );
  };

  export const useAi = () => {
    const context = useContext(AiContext);
    if (!context) throw new Error("useAi must be used inside AiProvider");
    return context;
  };
