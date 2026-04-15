import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAi } from "../ai/context/AiContext";
import { useAuth } from "../context/AuthContext";
import HomeService from "../services/HomeService";
import "../ai/css/AIChatStyle.css"; 
import sendIcon from "../ai/assets/icons/send-icon.png";

interface AiHeaderSearchProps {
  onPromptAuth?: () => void;
}

const AiHeaderSearch: React.FC<AiHeaderSearchProps> = ({ onPromptAuth }) => {
  const [input, setInput] = useState("");
  const { sendMessage } = useAi();
  const { user, setUser, uid } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const credits = user ? (user.ai_credits_remaining ?? 0) : null;

  const handleSend = async () => {
    if (!input.trim()) return;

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
      sendMessage(input);
      setInput("");
      
      if (location.pathname !== "/hisave-ai") {
        navigate("/hisave-ai");
      }
    } catch (error) {
      console.error("Error starting AI chat from header:", error);
      // Fallback
      sendMessage(input);
      setInput("");
      if (location.pathname !== "/hisave-ai") {
        navigate("/hisave-ai");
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
        <input
          type="text"

          className="header-ai-input"
          placeholder="Ask HiSAVE AI anything..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button 
          className={`header-ai-send-btn-pill ${input.trim() ? "sc-active" : ""}`} 
          onClick={handleSend}
          disabled={!input.trim()}
          title="Ask AI"
        >
          <span className="ai-sparkle-btn-icon">✨</span>
        </button>

      </div>
    </div>
  );
};



export default AiHeaderSearch;
