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
  const { sendMessage } = useAi();
  const { user, setUser, uid } = useAuth();
  const { searchTerm, setSearchTerm, setShowSearchResults } = useSearch();
  const navigate = useNavigate();
  const location = useLocation();

  const rawCredits = user ? (user.ai_credits_remaining ?? 0) : null;
  const credits = typeof rawCredits === 'number' ? rawCredits : (rawCredits !== null ? Number(rawCredits) : null);

  const handleSend = async () => {
    if (!aiInput.trim()) return;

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

      // 4. Send message and navigate IMMEDIATELY
      sendMessage(aiInput);
      setAiInput("");

      if (location.pathname !== "/hisave-ai") {
        navigate("/hisave-ai", { state: { autoOpenChat: true } });
      }

      // Update backend in the background to avoid blocking navigation
      HomeService.updateUser(updatedUser)
        .then(res => {
          setUser(updatedUser);
        })
        .catch(err => {
          console.error("Error updating credits in background:", err);
        });

    } catch (error) {
      console.error("Error starting AI chat from header:", error);
      // Fallback
      sendMessage(aiInput);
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
        <div className="header-search-label-standalone">
          ✨ HiSAVE AI
        </div>

        <input
          type="text"
          className="header-ai-input"
          placeholder="Ask AI anything..."
          value={aiInput}
          onChange={(e) => setAiInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button 
          className={`header-ai-send-btn ${aiInput.trim() ? "glow-active" : ""} ai-mode`} 
          onClick={handleSend}
          title="Ask AI"
        >
          <span className="star-icon">✨</span>
        </button>
      </div>
    </div>
  );
};



export default AiHeaderSearch;


