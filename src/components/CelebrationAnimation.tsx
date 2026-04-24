import React from 'react';
import { motion } from 'framer-motion';
import '../css/CelebrationAnimation.css';

const CelebrationAnimation = () => {
  // Generate random particles for confetti
  const confetti = Array.from({ length: 20 });
  const floatingCoins = Array.from({ length: 8 });

  return (
    <div className="celebration-container">
      <div className="celebration-content">
        
        {/* Background Particles */}
        {confetti.map((_, i) => (
          <motion.div
            key={`confetti-${i}`}
            className="confetti-particle"
            initial={{ 
              x: Math.random() * 100 + "%", 
              y: "110%", 
              rotate: 0,
              opacity: 1 
            }}
            animate={{ 
              y: "-10%", 
              rotate: 360,
              opacity: [0, 1, 1, 0]
            }}
            transition={{ 
              duration: Math.random() * 3 + 2, 
              repeat: Infinity, 
              delay: Math.random() * 5,
              ease: "linear"
            }}
            style={{
              backgroundColor: ['#f97316', '#3b82f6', '#22c55e', '#eab308'][Math.floor(Math.random() * 4)],
              left: `${Math.random() * 100}%`
            }}
          />
        ))}

        {/* Floating Coins/Rupee symbols */}
        {floatingCoins.map((_, i) => (
          <motion.div
            key={`coin-${i}`}
            className="floating-coin"
            animate={{
              y: [0, -40, 0],
              x: [0, Math.random() * 20 - 10, 0],
              rotate: [0, 10, -10, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{
              duration: Math.random() * 2 + 3,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.5
            }}
            style={{
              left: `${15 + (i * 10)}%`,
              top: `${20 + (Math.random() * 40)}%`
            }}
          >
            ₹
          </motion.div>
        ))}

        <div className="celebration-main">
          <motion.div 
            className="celebration-text"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="celebration-title">Celebrate Every Purchase</h2>
            <p className="celebration-subtitle">
              Never miss the best deal for your cards <span className="highlight-visa">VISA</span>, 
              <span className="highlight-mc"> Mastercard</span> & <span className="highlight-rupay"> RuPay</span>.
            </p>
          </motion.div>

          <div className="celebration-visuals">
            {/* The "Celebrators" */}
            <div className="celebrators-row">
              {[1, 2, 3].map((id) => (
                <motion.div 
                  key={id}
                  className="celebrator-avatar"
                  animate={{ 
                    y: [0, -15, 0],
                    rotate: id % 2 === 0 ? [0, 5, -5, 0] : [0, -5, 5, 0]
                  }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity, 
                    ease: "easeInOut",
                    delay: id * 0.3 
                  }}
                >
                  <div className="avatar-circle">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${id + 10}`} alt="User" />
                  </div>
                  <motion.div 
                    className="happy-bubble"
                    animate={{ scale: [0, 1, 1, 0], opacity: [0, 1, 1, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: id * 0.5 }}
                  >
                    Saved ₹{id * 500}! 🥳
                  </motion.div>
                </motion.div>
              ))}
            </div>

            {/* Floating Network Cards */}
            <div className="floating-networks">
              <motion.div 
                className="mini-card visa"
                animate={{ y: [0, -20, 0], rotate: [0, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                VISA
              </motion.div>
              <motion.div 
                className="mini-card mastercard"
                animate={{ y: [0, 20, 0], rotate: [0, 5, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              >
                Mastercard
              </motion.div>
              <motion.div 
                className="mini-card rupay"
                animate={{ y: [0, -15, 0], rotate: [0, 3, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              >
                RuPay
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CelebrationAnimation;
