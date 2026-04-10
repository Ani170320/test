  import React, { createContext, useContext, useEffect, useRef, useState } from "react";
  import { io, Socket } from "socket.io-client";
  import { useUserCards } from "../../context/UserCardContext";
  import { useAuth } from "../../context/AuthContext";

  const API_BASE_URL = "https://jmiazr2sjf.ap-south-1.awsapprunner.com";

  interface Message {
    id: number;
    user: string;
    bot: string;
  }

  interface AiContextType {
    messages: Message[];
    loading: boolean;
    sendMessage: (text: string) => void;
    clearChat: () => void;
  }

  const AiContext = createContext<AiContextType | null>(null);

  export const AiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const socketRef = useRef<Socket | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
  
    const { cards } = useUserCards();
    const { uid } = useAuth();
  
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
        // Only remove citations that are purely numeric/source text and DON'T look like they contain a URL
        // We let HisaveAiPage's cleanMessage do the heavy lifting for actually formatting the links.
        const cleanedMsg = msg
          .replace(/【.*?】/g, "") // Remove Chinese brackets often used for citations
          // Only remove citations if they don't seem to contain a URL (we check for http)
          .replace(/\[\d+(?::\d+)*†[^\]]*?\](?!(?:\()?(?:https?:\/\/))/g, "") 
          .replace(/\[\d+†[^\]]*?\](?!(?:\()?(?:https?:\/\/))/g, "");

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

    const sendMessage = (text: string) => { 
      if (!text.trim() || !socketRef.current) return;

      setLoading(true);

      const newId = Date.now();

      setMessages(prev => [
        ...prev,
        { id: newId, user: text, bot: "" }
      ]);

      // Always send payment methods if cards are available to ensure personalized responses
      let paymentMethods = (cards && cards.length > 0) ? formatCards(cards) : "[]";

      // IMPORTANT: Use user UID if logged in to track credits correctly on backend
      // Backend shuts off "prelogin" (guest) users after free tier is used.
      const identifier = uid || "prelogin";

      socketRef.current.emit("chat search", {
        who: identifier,
        data: text + " (Priority: offers for my cards. Else generic. Required: [Redeem](URL) once for each. No placeholders or images.)",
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
