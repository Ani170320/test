import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { useAi } from "../ai/context/AiContext";

import "../ai/css/AIChatThemeStyle.css";
import "../ai/css/AIChatStyle.css";
import logo from "../ai/assets/icons/Hisave logo.png";
import flightIcon from "../ai/assets/icons/flight-icon.png";
import fashionIcon from "../ai/assets/icons/Fashion.png";
import groceryIcon from "../ai/assets/icons/Grocery.png";
import cardIcon from "../ai/assets/icons/card-icon.png";
import topIcon from "../ai/assets/icons/Top.png";
import electronicsIcon from "../ai/assets/icons/electronics.png";
import mobileIcon from "../ai/assets/icons/Mobile.png";
import hotelIcon from "../ai/assets/icons/hotel-icon.png";
import cardsIcon from "../ai/assets/icons/cards.png";

import sendIcon from "../ai/assets/icons/send-icon.png";
import trashIcon from "../ai/assets/icons/trash.png";
import refreshIcon from "../ai/assets/icons/refresh.png";

import likeIcon from "../ai/assets/icons/like.png";
import dislikeIcon from "../ai/assets/icons/dislike.png";

const HisaveAiPage = ({ onShowMyCards }) => {
  const navigate = useNavigate();
  const { messages, loading, sendMessage, clearChat } = useAi();

  const messageEndRef = useRef(null);

  const [input, setInput] = useState("");
  const [showChat, setShowChat] = useState(false);
  const [credits, setCredits] = useState(3);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = (text) => {
    const messageText = text ?? input;
    if (!messageText.trim()) return;

    if (credits <= 0) {
      navigate("/pricing");
      return;
    }

    setCredits((prev) => prev - 1);
    setShowChat(true);
    sendMessage(messageText);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  const optionClick = (text) => {
    if (text === "Add Cards") {
      onShowMyCards && onShowMyCards();
      return;
    }
    handleSend(text);
  };

  const cleanMessage = (text) => {
    return text.replace(/\[\d+:\d+:[^\]]+\]/g, "");
  };

  const options = [
    { label: "Add Cards", icon: cardIcon },
    { label: "Cheapest Flights available", icon: flightIcon },
    { label: "Latest Trends in Fashion", icon: fashionIcon },
    { label: "Best Grocery Deals near you", icon: groceryIcon },
    { label: "Top Deals and offer for you", icon: topIcon },
    { label: "Top Discounts on Electronics", icon: electronicsIcon },
    { label: "Exclusive Mobile Offers", icon: mobileIcon },
    { label: "Top Hotel Deals for your stay", icon: hotelIcon },
    { label: "Compare My Cards", icon: cardsIcon },
  ];

  return (
    <div className="ai-chat-container">
      <div className="ai-chat">

        <div className="ai-mobile-header">
          <button
            className="ai-back-btn"
            onClick={() => {
              if (showChat) {
                setShowChat(false);
              } else {
                navigate(-1);
              }
            }}
          >
            ←
          </button>

          <div className="ai-brand">
            <img src={logo} alt="HiSAVE" className="ai-logo" />
          </div>

          <div className="ai-header-right">
            <button
            className="ai-subscription-btn"
            onClick={() => navigate("/pricing")}
            >
              Subscribe 
            </button>
            <div className="ai-credit-badge">
              {credits} Free Credits
            </div>

            <div className="ai-header-icons">
              <img
                src={trashIcon}
                alt="Clear"
                className="ai-header-icon"
                onClick={() => {
                  clearChat();
                  setShowChat(false);
                }}
              />
              <img
                src={refreshIcon}
                alt="Refresh"
                className="ai-header-icon"
                onClick={() => window.location.reload()}
              />
            </div>
          </div>
        </div>

        {!showChat && (
          <div className="ai-home-content">
            <div className="ai-mobile-title">
              <h2>
                Top Offers Available On <br />
                <span>Your Cards, Top Brands & Local Stores</span>
              </h2>
            </div>

            <div className="ai-horizontal-scroll">
              {options.map((item, index) => (
                <div
                  key={index}
                  className="ai-mobile-card"
                  onClick={() => optionClick(item.label)}
                >
                  <img src={item.icon} alt={item.label} />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {showChat && (
          <div className="ai-chat-communication">
            <div className="ai-chat-message-list">

              {messages.map((msg) => (
                <React.Fragment key={msg.id}>
                  <div className="ai-chat-user-text-message-block">
                    <div className="ai-chat-user-text-message">
                      {msg.user}
                    </div>
                  </div>

                  {msg.bot && (
                    <div className="ai-chat-system-text-message-block">
                      <div className="ai-chat-system-text-message">
                        <ReactMarkdown rehypePlugins={[rehypeRaw]}>
                          {cleanMessage(msg.bot)}
                        </ReactMarkdown>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              ))}

              {loading && (
                <div className="ai-chat-system-text-message-block">
                  <div className="ai-chat-system-text-message">
                    Typing...
                  </div>
                </div>
              )}

              <div ref={messageEndRef} />
            </div>  
          </div>
        )}

        <div className="ai-chat-search-panel">
          <div className="ai-chat-searchbar-container">
            <input
              className="ai-chat-searchbar"
              value={input}
              placeholder="Ask HiSAVE anything..."
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={credits <= 0}
            />

            <button
              className="ai-chat-search-button"
              onClick={() => handleSend()}
              disabled={!input.trim() || loading || credits <= 0}
            >
              <img src={sendIcon} alt="Send" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default HisaveAiPage;