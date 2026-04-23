import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { FaArrowLeft, FaTrashAlt, FaRedo, FaRegThumbsUp, FaRegThumbsDown } from "react-icons/fa";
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
    <path d="M 72 16 Q 72 28 84 32 Q 72 36 72 48 Q 72 36 60 32 Q 72 28 72 16" fill="url(#starGrad)" />
    <path d="M 22 70 Q 22 54 36 54 L 64 54 Q 78 54 78 70 L 78 98 L 22 98 Z" fill="white" stroke="#CBD5E1" strokeWidth="3" />
    <circle cx="38" cy="74" r="8" fill="white" stroke="#CBD5E1" strokeWidth="2.5" />
    <circle cx="38" cy="74" r="4" fill="black" />
    <circle cx="62" cy="74" r="8" fill="white" stroke="#CBD5E1" strokeWidth="2.5" />
    <circle cx="62" cy="74" r="4" fill="black" />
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
  const location = useLocation();
  const { messages, loading, sendMessage, clearChat, updateFeedback, deleteMessage } = useAi();
  const { user, setUser, uid } = useAuth();
  const { cards } = useUserCards();
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  const [input, setInput] = useState("");
  const [showChat, setShowChat] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);



  // Get credits exclusively from backend mapping to ai_credits_remaining without fake defaults
  // Only treat credits as 0 if the user is explicitly loaded and has no credits.
  // We use null to indicate 'unknown/loading' state to avoid premature blocking.
  const credits = user ? (user.ai_credits_remaining ?? 0) : null;
  const isOutOfCredits = user && credits !== null && credits <= 0;

  useEffect(() => {
    // Use 'auto' for instant jump without vibrating/flickering during streaming
    messageEndRef.current?.scrollIntoView({ behavior: "auto" });
  }, [messages, loading]);

  const prevMessagesLengthRef = useRef(messages.length);

  useEffect(() => {
    if ((location.state as any)?.autoOpenChat) {
      setShowChat(true);
      window.history.replaceState({}, document.title);
    } else if (messages.length > prevMessagesLengthRef.current) {
      setShowChat(true);
    }
    prevMessagesLengthRef.current = messages.length;
  }, [messages.length, location.state]);



  const handleSend = async (text?: string) => {
    const messageText = text ?? input;
    if (!messageText.trim()) return;

    // 1. Check if user is logged in
    // Note: Mobile app allows prelogin/guest messages, so we only prompt if trial is exhausted
    // or if the action specifically requires login.
    const identifier = uid || "prelogin";

    // 2. Check if credits are available
    if (credits !== null && credits <= 0) {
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

    if (text === "Compare My Cards") {
      if (cards.length === 0) {
        if (!uid) {
          // If guest, redirect to login
          if (onPromptAuth) onPromptAuth();
          return;
        }
        // Redirect to no-cards if logged in but no cards
        window.location.href = `https://example.com/no-cards?uid=${uid}&qst=Compare%20My%20Cards`;
        return;
      }
      handleSend("Compare My Cards");
      return;
    }

    handleSend(text);
  };

  const cleanMessage = (text: string) => {
    const isImageUrl = (url: string) => /\.(jpg|jpeg|png|gif|webp|svg|heic)(\?.*)?$/i.test(url);

    let cleaned = text
      .replace(/【.*?】/g, "") // Removes markers like 【1:1†source】
      // Convert citations with URLs to "Redeem" links (IGNORE IMAGES)
      .replace(/\[\d+(?::\d+)*(?:†|:)(https?:\/\/[^\s\]]+)\]/g, (match, url) => {
        return isImageUrl(url) ? "" : `[Redeem](${url})`;
      })
      // Standardize all other markdown links to "Redeem" text (IGNORE IMAGES)
      .replace(/\[[^\]]+\]\((https?:\/\/[^\s\)]+)\)/g, (match, url) => {
        if (isImageUrl(url) || url.includes("addcard")) return match;
        return `[Redeem](${url})`;
      })
      // Convert links in brackets: [https://...] -> [Redeem](URL) (IGNORE IMAGES)
      .replace(/\[(https?:\/\/[^\s\]]+)\]/g, (match, url) => {
        return isImageUrl(url) ? match : `[Redeem](${url})`;
      })
      // Naked URLs: Make them clickable but KEEP the URL as the text.
      .replace(/(?<!\]\()(https?:\/\/[^\s\)]+)(?![^\[]*\])/g, "[$1]($1)")
      // Remove remaining numeric/text citations that don't have URLs
      .replace(/\[\d+(?::\d+)*(?:†|:)[^\]]*?\]/g, "")
      .replace(/\[\d+†[^\]]*?\]/g, "")
      // Safety: Aggressively remove any placeholder links to example.com except addcard
      .replace(/\[?Redeem\]?\(https?:\/\/example\.com(?!.*addcard)[^\)]*\)/gi, "")
      .replace(/https?:\/\/example\.com(?!.*addcard)[^\s)]*/gi, "")
      // Fix broken "Add Card" link fragments (e.g. !Add](... or Add](... missing parenthesis)
      .replace(/([.!?])?\s*[\[]*Add[\]\s]*\(?https:\/\/example\.com\/addcard\)?/gi, "$1 [Add Card](https://example.com/addcard)")
      // Specific mobile fix: Add line break before Add Card
      .replace(/(\S)(\s*\[Add Card\]\(https:\/\/example\.com\/addcard\))/g, "$1 <br><br>\n$2")
      // Remove broken tags and fragments as seen in screenshots
      .replace(/<a\s+[^>]*>?/gi, "")
      .replace(/<\/a>/gi, "")
      .replace(/">Add\) Card/gi, "")
      .replace(/">\[?\]?\(?\)?/gi, "") // Removes things like ">[])"
      .replace(/<a\s+href=["']\[?\)?\]?\)?/gi, ""); // Removes fragments like "<a href="[)"

    return cleaned;
  };

  const getOfferLink = (prompt: string) => {
    const matchedKey = Object.keys(cardTextMap).find(key =>
      prompt.toLowerCase().includes(key.toLowerCase())
    );
    if (matchedKey) {
      const keyword = keywordMap[matchedKey.toLowerCase()] || "General";
      const identifier = uid || "prelogin";
      return `<br/><br/><a href="https://example.com/cardoffers?uid=${identifier}&qst=${keyword}" class="ai-offer-link">${cardTextMap[matchedKey]}</a>`;
    }
    return "";
  };

  const cardTextMap: Record<string, string> = {
    "Latest Trends in Fashion": "<b>SAVE</b> upto 40% on Fashion and upto Rs 10,000 cashback.",
    "Best Grocery Deals near you": "<b>SAVE</b> upto 40% on Groceries and upto Rs 10,000 cashback.",
    "Top Deals and offer for you": "<b>SAVE</b> big on top deals with exclusive cashback offers!",
    "Top Discounts on Electronics": "<b>SAVE</b> About Rs 40,000 on electronics 📱 and upto Rs 5000 cashback!",
    "Exclusive Mobile Offers": "<b>SAVE</b> About Rs 35,000 on mobiles 📱 and upto Rs 6500 cashback!",
    "Cheapest Flights available": "<b>SAVE</b> Over Rs 20,000 on flights ✈ and over Rs 3900 cashback!",
    "Top Hotel Deals for your stay": "<b>SAVE</b> on Hotels & travel - reduce expense by 50% upto Rs 60,000 with Rs 8500 cashback.",
  };

  const keywordMap: Record<string, string> = {
    "latest trends in fashion": "Fashion",
    "best grocery deals near you": "Groceries",
    "top deals and offer for you": "All",
    "top discounts on electronics": "Electronics",
    "exclusive mobile offers": "Mobiles",
    "cheapest flights available": "Flights",
    "top hotel deals for your stay": "Hotels"
  };

  const placeholders = [
    "Takeout offers",
    "Dining offers",
    "Delhi flights",
    "Top deals on Goa hotels",
    "Lounge on SBI Cards"
  ];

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

                <div className={`ai-credits-energy-plate ${credits === 0 ? "status-red" :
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
                  <span
                    title="Clear Chat"
                    className="ai-header-icon-colorful trash-icon-color"
                    onClick={() => {
                      clearChat();
                      setShowChat(false);
                    }}
                  >
                    <FaTrashAlt />
                  </span>
                  <span
                    title="Refresh data"
                    className="ai-header-icon-colorful refresh-icon-color"
                    onClick={() => window.location.reload()}
                  >
                    <FaRedo />
                  </span>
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
                      placeholder={isOutOfCredits ? "You're out of credits. Subscribe to continue." : placeholders[placeholderIndex]}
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

                <div className="ai-hero-action-box pop-entry delay-2">
                  {/* Add Cards Button */}
                  {options.filter(o => o.label === "Add Cards").map((item, index) => (
                    <div
                      key={index}
                      className="ai-wallet-action-btn"
                      onClick={() => optionClick(item.label)}
                    >
                      <div className="wallet-peeking-card">
                        {item.icon && <img src={item.icon} alt={item.label} className="wallet-card-mini-icon" />}
                        <span className="wallet-combined-text">
                          Add Card <span className="wallet-text-highlight">personalized offers</span>
                        </span>
                      </div>
                      <div className="wallet-pocket-front">
                        <span className="wallet-plus-small">+</span>
                      </div>
                    </div>  
                  ))}

                  {/* My Cards Button */}
                  <div
                    className="ai-wallet-action-btn my-cards-variant"
                    onClick={() => onShowMyCards && onShowMyCards()}
                  >
                    <div className="wallet-peeking-card my-cards-peeking">
                      <img src={cardsIcon} alt="My Cards" className="wallet-card-mini-icon " />
                      <span className="wallet-combined-text">
                        Saved Cards <span className="wallet-text-highlight blue">{cards.length} {cards.length === 1 ? 'Card' : 'Cards'}</span>
                      </span>
                    </div>
                    <div className="wallet-pocket-front my-cards-pocket">
                      <span className="cards-stack-icon">💳</span>
                    </div>
                  </div>
                </div>


                {/* Suggestions Grid */}
                <div className="ai-suggestions-grid pop-entry delay-3">

                  {options.filter(o => o.label !== "Add Cards").map((item, index) => (
                    <div
                      key={index}
                      className={`ai-compact-feature-box ${item.label === "HiSAVE Exclusive" ? "exclusive-tile" : ""}`}
                      onClick={() => optionClick(item.label)}
                    >
                      {item.icon && <img src={item.icon} alt={item.label} className="feature-mini-icon" />}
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
                          <span
                            className="add-card-link"
                            onClick={() => optionClick("Add Cards")}
                            style={{ 
                              marginBottom: '12px', 
                              borderBottom: '1px solid #f1f5f9', 
                              paddingBottom: '8px', 
                              display: 'flex', 
                              width: '100%',
                              color: cards.length > 0 ? '#1D87C9' : '#E25821' /* Dynamic color based on condition */
                            }}
                          >
                           {cards.length > 0 
                             ? "Add more cards for more personalized offers" 
                             : "Add your cards to get personalized offers"}
                          </span>
                          <ReactMarkdown
                            rehypePlugins={[rehypeRaw]}
                            components={{
                              a: ({ node, ...props }) => {
                                const isAddCard = props.href === "https://example.com/addcard";
                                return (
                                  <a
                                    {...props}
                                    target={isAddCard ? "_self" : "_blank"}
                                    rel="noopener noreferrer"
                                    className="ai-chat-link"
                                    onClick={(e) => {
                                      if (isAddCard) {
                                        e.preventDefault();
                                        optionClick("Add Cards");
                                      }
                                    }}
                                  >
                                    {props.children}
                                  </a>
                                );
                              }
                            }}
                          >
                            {cleanMessage(msg.bot + (!loading ? getOfferLink(msg.user) : ""))}
                          </ReactMarkdown>
                          <div className="ai-message-footer">
                            <div className="message-feedback-group">
                              <span
                                className={`feedback-btn ${msg.feedback === 'like' ? 'active-like' : ''}`}
                                onClick={() => updateFeedback(msg.id, msg.feedback === 'like' ? null : 'like')}
                                title="Like"
                              >
                                <FaRegThumbsUp />
                              </span>
                              <span
                                className={`feedback-btn ${msg.feedback === 'dislike' ? 'active-dislike' : ''}`}
                                onClick={() => updateFeedback(msg.id, msg.feedback === 'dislike' ? null : 'dislike')}
                                title="Dislike"
                              >
                                <FaRegThumbsDown />
                              </span>
                              <span
                                className="feedback-btn"
                                onClick={() => sendMessage(msg.user)}
                                title="Retry"
                              >
                                <FaRedo />
                              </span>
                              <span
                                className="feedback-btn"
                                onClick={() => deleteMessage(msg.id)}
                                title="Delete message"
                              >
                                <FaTrashAlt />
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                ))}

                {loading && (
                  <div className="ai-chat-system-text-message-block">
                    <div className="ai-chat-system-text-message loading-state">
                      <div className="fetching-text">HiSAVE AI is fetching you the best results ...</div>
                      <div className="ai-typing-indicator mini">
                        <div className="typing-dot"></div>
                        <div className="typing-dot"></div>
                        <div className="typing-dot"></div>
                      </div>
                    </div>
                  </div>
                )}

                {!uid && messages.length > 0 && !loading && (
                  <div className="signup-container mt-4 mb-4">
                    <button className="signup-button" onClick={() => navigate('/login')}>Signup or login</button>
                  </div>
                )}

                <div ref={messageEndRef} />
              </div>

              {/* Search Bar at Bottom when Chatting */}
              {uid && (
                <div className="ai-chat-search-panel anchored-bottom">
                  <div className="ai-chat-searchbar-container">
                    <input
                      className={`ai-chat-searchbar ${isOutOfCredits ? 'disabled' : ''}`}
                      value={input}
                      placeholder={isOutOfCredits ? "You're out of credits. Subscribe to continue." : placeholders[placeholderIndex]}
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
              )}

            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default HisaveAiPage;
