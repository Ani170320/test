import React from "react";
import ReactMarkdown from "react-markdown";
import { useNavigate } from "react-router-dom";

interface Offer {
  merchant?: string;
  description?: string;
  validTill?: string;
  redeemUrl?: string;
}

interface Props {
  user?: string;
  bot?: any; // can be string or JSON
}

const ChatMessage: React.FC<Props> = ({ user, bot }) => {
  const navigate = useNavigate();

  if (!bot && !user) return null;

  // 🔴 Block subscription message completely
  if (
    typeof bot === "string" &&
    (
      bot.toLowerCase().includes("search limit exceeded") ||
      bot.toLowerCase().includes("upgrade to continue")
    )
  ) {
    return null;
  }

  const renderBotMessage = () => {

    // ✅ CASE 1: If backend sends JSON with offers
    if (typeof bot === "object" && bot?.offers) {
      const offers: Offer[] = bot.offers;

      return (
        <div>
          <p><strong>Here are the best flight offers available:</strong></p>

          {offers.map((offer, index) => (
            <div key={index} style={{ marginBottom: "12px" }}>
              <div>
                <strong>{index + 1}. {offer.merchant}</strong>
              </div>

              {offer.description && (
                <div>{offer.description}</div>
              )}

              {offer.validTill && (
                <div>Offer valid till {offer.validTill}</div>
              )}

              {offer.redeemUrl && (
                <div>
                  <a
                    href={offer.redeemUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: "#2563eb",
                      fontWeight: 600,
                      textDecoration: "underline"
                    }}
                  >
                    Redeem here
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      );
    }

    // ✅ CASE 2: If backend sends plain string
    if (typeof bot === "string") {
      return (
        <ReactMarkdown
          components={{
            a: ({ href, children, ...props }) => {
              if (href && href.includes("add-card")) {
                return (
                  <span
                    onClick={() => navigate("/add-card")}
                    style={{
                      cursor: "pointer",
                      color: "#2563eb",
                      fontWeight: 600,
                      textDecoration: "underline",
                    }}
                  >
                    {children}
                  </span>
                );
              }

              return (
                <a
                  {...props}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {children}
                </a>
              );
            },
          }}
        >
          {bot}
        </ReactMarkdown>
      );
    }

    return null;
  };

  return (
    <>
      {user && (
        <div className="ai-chat-user-text-message-block">
          <div className="ai-chat-user-text-message">
            {user}
          </div>
        </div>
      )}

      {bot && (
        <div className="ai-chat-system-text-message-block">
          <div className="ai-chat-system-text-message">
            {renderBotMessage()}
          </div>
        </div>
      )}
    </>
  );
};

export default ChatMessage;