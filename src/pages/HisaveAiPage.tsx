import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { FaArrowLeft } from "react-icons/fa";
import { useAi } from "../ai/context/AiContext";
import { useAuth } from "../context/AuthContext";
import HomeService from "../services/HomeService";
import { useUserCards } from "../context/UserCardContext";
import { toast } from 'react-toastify';


import "../ai/css/AIChatThemeStyle.css";
import "../ai/css/AIChatStyle.css";

const HiSaveAILogo = () => (
  <svg width="72" height="72" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="ai-logo-svg">
    <circle cx="50" cy="50" r="48" fill="white" stroke="#E2E8F0" strokeWidth="2.5" />
    <text x="43" y="55" fontFamily="'Inter', sans-serif" fontWeight="900" fontSize="36" fill="#E25821" textAnchor="middle">Hi</text>
    <path d="M 72 16 Q 72 28 84 32 Q 72 36 72 48 Q 72 36 60 32 Q 72 28 72 16" fill="url(#starGrad)"/>
    <path d="M 22 70 Q 22 54 36 54 L 64 54 Q 78 54 78 70 L 78 98 L 22 98 Z" fill="white" stroke="#CBD5E1" strokeWidth="3" />
    <circle cx="38" cy="74" r="8" fill="white" stroke="#CBD5E1" strokeWidth="2.5"/>
    <circle cx="38" cy="74" r="4" fill="black"/>
    <circle cx="62" cy="74" r="8" fill="white" stroke="#CBD5E1" strokeWidth="2.5"/>
    <circle cx="62" cy="74" r="4" fill="black"/>
    <defs>
      <linearGradient id="starGrad" x1="60" y1="16" x2="84" y2="48">
        <stop offset="0%" stopColor="#E25821" />
        <stop offset="100%" stopColor="#1D87C9" />
      </linearGradient>
    </defs>
  </svg>
);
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

interface HisaveAiPageProps {
  onShowMyCards: () => void;
  onPromptAuth?: () => void;
}

const HisaveAiPage: React.FC<HisaveAiPageProps> = ({ onShowMyCards, onPromptAuth }) => {
  const navigate = useNavigate();
  const { messages, loading, sendMessage, clearChat } = useAi();
  const { user, setUser, uid } = useAuth();
  const { cards } = useUserCards();
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  const [input, setInput] = useState("");
  const [showChat, setShowChat] = useState(false);



  // Get credits exclusively from backend mapping to ai_credits_remaining without fake defaults
  // Only treat credits as 0 if the user is explicitly loaded and has no credits.
  // We use null to indicate 'unknown/loading' state to avoid premature blocking.
  const credits = user ? (user.ai_credits_remaining ?? 0) : null;
  const isOutOfCredits = user && credits !== null && credits <= 0;

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    // We only force showChat if the user sends a message or if messages change 
    // but the user wants to start on the home page usually.
    // For now, let's keep it false until a new message is handled.
  }, []);



  const handleSend = async (text?: string) => {
    const messageText = text ?? input;
    if (!messageText.trim()) return;

    // 1. Check if user is logged in
    if (!uid) {
      if (onPromptAuth) onPromptAuth();
      return;
    }

    // 2. Check if credits are available
    if (credits <= 0) {
      toast.error("⚡ You're out of credits. Subscribe to continue.");
      navigate("/pricing");
      return;
    }


    // 3. Decrement credits and sync with backend
    try {
      const updatedRemaining = credits - 1;
      const updatedUsed = (user?.ai_credits_used ?? 0) + 1;
      
      // Prepare updated user object with new keys
      const updatedUser = {
        ...user,
        ai_credits_remaining: updatedRemaining,
        ai_credits_used: updatedUsed,
        is_free_trial_used: true,
        modified_by: "HiSAVE AI",
        modified_date: new Date().toISOString(),
      };

      // Update backend
      await HomeService.updateUser(updatedUser);
      
      // Update global state
      setUser(updatedUser);

      // Proceed with message
      setShowChat(true);
      sendMessage(messageText);
      setInput("");
    } catch (error) {
      console.error("Error updating credits:", error);
      toast.warn("⚠️ Prediction in progress, but credit sync failed.");
      // Fallback: still send message but maybe don't decrement? 

      // User requirement says it should decrement.
      setShowChat(true);
      sendMessage(messageText);
      setInput("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  const optionClick = (text: string) => {
    if (text === "Add Cards") {
      onShowMyCards && onShowMyCards();
      return;
    }

    if (text === "Compare my Cards") {
      if (cards.length === 0) {
        // Show custom message instead of sending to AI if no cards
        const botMsgId = Date.now() + 1;
        setMessages(prev => [...prev, 
          { id: Date.now(), user: text },
          { id: botMsgId, bot: "You haven't added any cards yet. Please add your cards first so I can compare their benefits and find the best offers for you!", status: 'done' }
        ]);
        return;
      }
      // If they have cards, send a more descriptive prompt to the AI
      handleSend("Based on all of my saved cards, compare them and tell me which card is best for which offer across categories like Travel, Dining, and Shopping. Give me a detailed comparison.");
      return;
    }

    handleSend(text);
  };

  const cleanMessage = (text: string) => {
    return text
      // 1. Convert citations with URLs to "Redeem" links: [1:1:https://...] or [1:1†https://...]
      // We process these FIRST so they become standard markdown links.
      .replace(/\[\d+(?::\d+)*(?:†|:)(https?:\/\/[^\s\]]+)\]/g, "[Redeem]($1)")
      
      // 2. Standardize all other markdown links to "Redeem" text: [Brand](URL)
      .replace(/\[[^\]]+\]\((https?:\/\/[^\s\)]+)\)/g, "[Redeem]($1)")
      
      // 3. Convert links in brackets: [https://...] -> [Redeem](URL)
      .replace(/\[(https?:\/\/[^\s\]]+)\]/g, "[Redeem]($1)")
      
      // 4. Naked URLs: Make them clickable but KEEP the URL as the text.
      // This prevents the "To redeem, visit Redeem" double-link issue.
      .replace(/(?<!\]\()(https?:\/\/[^\s\)]+)(?![^\[]*\])/g, "[$1]($1)")
      
      // 5. Remove remaining numeric/text citations that don't have URLs: [1:1:source] or [1:1†source]
      .replace(/\[\d+(?::\d+)*(?:†|:)[^\]]*?\]/g, "")
      .replace(/\[\d+†[^\]]*?\]/g, "")
      
      // 6. Final safety: Aggressively remove any placeholder links or malformed references to example.com
      // This catches forms like: [Add](example.com), Add](example.com), and plain example.com links
      .replace(/\[?Redeem\]?\(https?:\/\/example\.com[^\)]*\)/gi, "")
      .replace(/\[?Add\]?\(https?:\/\/example\.com[^\)]*\)/gi, "")
      .replace(/\[?[^\]]*\]?\(https?:\/\/example\.com[^\)]*\)/gi, "")
      .replace(/https?:\/\/example\.com[^\s)]*/gi, "")
      
      // 7. Remove any raw HTML link tags or broken fragments that the AI might try to inject
      .replace(/<a\s+[^>]*>/gi, "")
      .replace(/<\/a>/gi, "")
      .replace(/">Add\) Card/gi, ""); // Specific fix for the messy string seen in screenshots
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
          <div className="ai-header-left-group">
            <div style={{ display: 'flex', alignItems: 'center', gap: '48px', cursor: 'pointer' }} onClick={() => {
                if (showChat) {
                  setShowChat(false);
                } else {
                  navigate(-1);
                }
              }}>

              <button className="back-button">
                <FaArrowLeft />
              </button>

              <div className="ai-logo-text-group">
                 <div className="ai-logo-mini-container">
                    <HiSaveAILogo />
                 </div>
                 <span className="ai-brand-name">
                   <span className="brand-hi">Hi</span>
                   <span className="brand-save">SAVE</span> 
                   <span className="brand-ai">AI</span>
                 </span>
              </div>
            </div>


          </div>

          <div className="ai-header-right">
            <div className="ai-header-actions-col">
              <div className="ai-header-buttons-row">
                <button
                  className="ai-view-plans-btn"
                  onClick={() => navigate("/pricing")}
                >
                  View Plans
                </button>

                <div className={`ai-credits-energy-plate ${
                  credits === 0 ? "status-red" : 
                  (credits !== null && credits <= 5) ? "status-yellow" : 
                  "status-blue"
                }`}>
                   <div className="power-logo-container">
                      <span className="power-bolt">⚡</span>
                   </div>
                   <div className="energy-text">
                      <span className="energy-value">{credits} Credits</span>
                   </div>



                </div>



                <div className="ai-header-icons">
                  <img
                    src={trashIcon}
                    alt="Clear"
                    title="Clear Chat"
                    className="ai-header-icon"
                    onClick={() => {
                      clearChat();
                      setShowChat(false);
                    }}
                  />
                  <img
                    src={refreshIcon}
                    alt="Refresh"
                    title="Refresh data"
                    className="ai-header-icon"
                    onClick={() => window.location.reload()}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>



        <div className="ai-chat-body">


          {isOutOfCredits && (
            <div className="ai-locked-overlay">
              <div className="ai-locked-card v2">
                <div className="lock-icon-wrapper premium-pulse">
                  <span className="lock-icon">⚡</span>
                </div>
                
                <div className="ai-loss-header">
                  <div className="loss-amount v2-small">You lose Rs 5000 & more per month</div>
                </div>

                <div className="ai-roi-badge v2">
                  <span>Upgrade for just</span> <strong>Rs 129/ month</strong>
                </div>

                <div className="ai-value-highlights v2">
                   <div className="val-item">💎 <span>AI automatically switches to the best card</span></div>
                   <div className="val-item">🛡️ <span>Smart personalized card offers</span></div>
                </div>

                <div className="ai-trust-pills">
                   <span>🔒 Secure & Private</span>
                   <span>💳 Works with all cards</span>
                </div>

                <button className="ai-locked-cta primary-gradient v2-pulse" onClick={() => navigate("/pricing")}>
                  Unlock My Savings
                </button>
                
                <button className="ai-locked-secondary v2-dim" onClick={() => navigate(-1)}>
                   Continue with limited access
                </button>
              </div>
            </div>
          )}


          {!showChat ? (
            <div className={`ai-landing-hub ${credits <= 0 ? 'credits-locked' : ''}`}>
              
              <div className="ai-hero-mission-block">
                <h1 className="ai-hero-mission-title">
                  TOP OFFERS AVAILABLE ON <span className="highlight">YOUR CARDS, TOP BRANDS</span>
                </h1>
                <div className="ai-usage-hint-text">
                   💡 1 prompt = 1 credit
                </div>
              </div>

              {/* Central Hub Container */}
              <div className="ai-central-action-stack">


                {/* Search Hub (Primary Position) */}
                <div className="ai-chat-search-panel middle-position pop-entry delay-1">
                   <div className="ai-chat-searchbar-container">
                     <input
                       className={`ai-chat-searchbar ${isOutOfCredits ? 'disabled' : ''}`}
                       value={input}
                       placeholder={isOutOfCredits ? "You're out of credits. Subscribe to continue." : "Ask about offers, flights, groceries..."}
                       onChange={(e) => setInput(e.target.value)}
                       onKeyDown={handleKeyDown}
                       disabled={!!isOutOfCredits}
                     />
                     <button
                       className={`ai-chat-search-button ${input.trim() ? "glow-active" : ""}`}
                       onClick={() => handleSend()}
                       disabled={!input.trim() || loading || credits <= 0}
                     >
                       <span className="ai-sparkle-btn-icon">✨</span>
                     </button>
                   </div>
                </div>
                
                {/* Hero Card: Add Cards (Below Search) */}
                <div className="ai-hero-action-box pop-entry delay-2">
                  {options.filter(o => o.label === "Add Cards").map((item, index) => (
                    <div
                      key={index}
                      className="ai-compact-hero-card"
                      onClick={() => optionClick(item.label)}
                    >
                      <img src={item.icon} alt={item.label} className="hero-card-icon-mini" />
                      <div className="ai-card-content">
                        <span className="hero-card-label-mini">{item.label}</span>
                        <span className="hero-card-subtext-mini">Unlock personalized offers</span>
                      </div>
                      <div className="hero-card-arrow-mini">→</div>
                    </div>
                  ))}
                </div>

                {/* Suggestions Grid */}
                <div className="ai-suggestions-grid pop-entry delay-3">

                  {options.filter(o => o.label !== "Add Cards").map((item, index) => (
                    <div
                      key={index}
                      className="ai-compact-feature-box"
                      onClick={() => optionClick(item.label)}
                    >
                      <img src={item.icon} alt={item.label} className="feature-mini-icon" />
                      <span className="feature-label">{item.label}</span>
                    </div>
                  ))}
                </div>

              </div>
            </div>
          ) : (


            <div className={`ai-chat-communication ${credits <= 0 ? 'credits-locked' : ''}`}>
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
                          <ReactMarkdown 
                            rehypePlugins={[rehypeRaw]}
                            components={{
                              a: ({ node, ...props }) => (
                                <a 
                                  {...props} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="ai-chat-link"
                                >
                                  {props.children}
                                </a>
                              )
                            }}
                          >
                            {cleanMessage(msg.bot)}
                          </ReactMarkdown>
                          <div className="ai-add-card-footer">
                            <span
                              className="add-card-link"
                              onClick={() => optionClick("Add Cards")}
                            >
                              Add Card
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                ))}

                {loading && (
                  <div className="ai-chat-system-text-message-block">
                    <div className="ai-typing-indicator">
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                    </div>
                  </div>
                )}


                <div ref={messageEndRef} />
              </div>

              {/* Search Bar at Bottom when Chatting */}
              <div className="ai-chat-search-panel anchored-bottom">
                 <div className="ai-chat-searchbar-container">
                   <input
                     className={`ai-chat-searchbar ${isOutOfCredits ? 'disabled' : ''}`}
                     value={input}
                     placeholder={isOutOfCredits ? "You're out of credits. Subscribe to continue." : "Ask about offers, flights, groceries..."}
                     onChange={(e) => setInput(e.target.value)}
                     onKeyDown={handleKeyDown}
                     disabled={!!isOutOfCredits}
                   />
                   <button
                     className={`ai-chat-search-button ${input.trim() ? "glow-active" : ""}`}
                     onClick={() => handleSend()}
                     disabled={!input.trim() || loading || credits <= 0}
                   >
                     <span className="ai-sparkle-btn-icon">✨</span>
                   </button>
                 </div>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default HisaveAiPage;
