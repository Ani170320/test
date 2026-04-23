import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAi } from "../ai/context/AiContext";
import { useAuth } from "../context/AuthContext";
import { useSearch } from "../context/SearchContext";
import HomeService from "../services/HomeService";
import "../ai/css/AIChatStyle.css"; 
import sendIcon from "../ai/assets/icons/send-icon.png";

interface AiHeaderSearchProps {
  onPromptAuth?: () => void;
}

const AiHeaderSearch: React.FC<AiHeaderSearchProps> = ({ onPromptAuth }) => {
  const [aiInput, setAiInput] = useState("");
  const [offerInput, setOfferInput] = useState("");
  const [searchType, setSearchType] = useState<"ai" | "offer">("ai");
  const { sendMessage } = useAi();
  const { user, setUser, uid } = useAuth();
  const { searchTerm, setSearchTerm, setShowSearchResults } = useSearch();
  const navigate = useNavigate();
  const location = useLocation();

  const credits = user ? (user.ai_credits_remaining ?? 0) : null;

  // Sync with global search for Offers mode
  useEffect(() => {
    // Small delay to ensure toggle animation finishes before triggering layout shifts
    const timer = setTimeout(() => {
      if (searchType === "offer") {
        setSearchTerm(offerInput);
        if (!offerInput.trim()) {
          setShowSearchResults(false);
        }
      } else {
        setSearchTerm("");
        setShowSearchResults(false);
      }
    }, 100); 

    return () => clearTimeout(timer);
  }, [offerInput, searchType, setSearchTerm, setShowSearchResults]);

  // Sync internal offer input from global search term (for 'Back' button sync)
  useEffect(() => {
    if (searchType === "offer" && searchTerm !== offerInput) {
      setOfferInput(searchTerm);
    }
  }, [searchTerm, searchType]);

  const currentInput = searchType === "ai" ? aiInput : offerInput;
  const setInput = (val: string) => searchType === "ai" ? setAiInput(val) : setOfferInput(val);

  const handleSend = async () => {
    if (!currentInput.trim()) return;

    if (searchType === "offer") {
      setSearchTerm(offerInput);
      setShowSearchResults(true);
      if (location.pathname !== "/") {
        navigate("/");
      }
      return;
    }

    // 1. Check if user is logged in
    if (!uid) {
      if (onPromptAuth) onPromptAuth();
      return;
    }

    // 2. Check if credits are available
    if (credits !== null && credits <= 0) {
      alert("You're out of credits. Subscribe to continue.");
      navigate("/pricing");
      return;
    }

    try {
      // 3. Optional: Decrement credits (Logic duplicated from HisaveAiPage for consistency)
      const updatedRemaining = (credits ?? 0) - 1;
      const updatedUsed = (user?.ai_credits_used ?? 0) + 1;
      
      const updatedUser = {
        ...user,
        ai_credits_remaining: updatedRemaining,
        ai_credits_used: updatedUsed,
        is_free_trial_used: true,
        modified_by: "HiSAVE AI Header",
        modified_date: new Date().toISOString(),
      };

      await HomeService.updateUser(updatedUser);
      setUser(updatedUser);

      // 4. Send message and navigate
      sendMessage(currentInput);
      setAiInput("");
      
      if (location.pathname !== "/hisave-ai") {
        navigate("/hisave-ai", { state: { autoOpenChat: true } });
      }
    } catch (error) {
      console.error("Error starting AI chat from header:", error);
      // Fallback
      sendMessage(currentInput);
      setAiInput("");
      if (location.pathname !== "/hisave-ai") {
        navigate("/hisave-ai", { state: { autoOpenChat: true } });
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="header-ai-search-container">
      <div className="header-ai-searchbar-wrapper">
        <div className="header-search-mode-toggle-internal">
          <div 
            className={`mode-toggle-pill ${searchType === "offer" ? "active" : ""}`}
            onClick={() => setSearchType("offer")}
          >
            Offers
          </div>
          <div 
            className={`mode-toggle-pill ${searchType === "ai" ? "active" : ""}`}
            onClick={() => setSearchType("ai")}
          >
            ✨ AI
          </div>
        </div>

        <input
          type="text"
          className="header-ai-input"
          placeholder={searchType === "ai" ? "Ask AI anything..." : "Search for offers, brands..."}
          value={currentInput}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button 
          className={`header-ai-send-btn ${currentInput.trim() ? "glow-active" : ""} ${searchType === "ai" ? "ai-mode" : "offer-mode"}`} 
          onClick={handleSend}
          title={searchType === "ai" ? "Ask AI" : "Search Offers"}
        >
          {searchType === "ai" ? (
            <span className="star-icon">✨</span>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="search-svg">
              <circle cx="11" cy="11" r="7" stroke="white" strokeWidth="2.5"/>
              <path d="M16 16L20 20" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};



export default AiHeaderSearch;
