import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';

import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


import { AuthProvider, useAuth } from './context/AuthContext';
import { SearchProvider } from './context/SearchContext';
import { AiProvider } from "./ai/context/AiContext";
import { CartProvider } from './context/CartContext';


import Home from './pages/Homepage';
import Footer from './components/footer';
import Header from './components/header';
import CardDetails from './pages/OfferDetailsPage';
import VoucherPage from './pages/VoucherPage';
import LoginPopup from './pages/LoginPage'; 
import EditProfileModal from './components/profile';
import PageTitleSetter from './components/PageTitle';
import HisaveAiPage from "./pages/HisaveAiPage";
import PricingPage from './pages/PricingPage';
import PaymentStatus from "./pages/PaymentStatus";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/TermsConditions";
import AboutUs from "./pages/AboutUs";
import RefundPolicy from "./pages/RefundPolicy";
import AddCardPage from "./pages/AddCardPage";
import { UserCardProvider } from "./context/UserCardContext";
import MyCardsPopup from "./components/MyCardsPopup";
import LoginPromptModal from "./components/LoginPromptModal";

const Layout = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showMyCardsPopup, setShowMyCardsPopup] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const { uid } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const hideLayout =
  location.pathname === "/hisave-ai" || location.pathname === "/pricing";

  // Centralized protection helper
  const protectedAction = (action: () => void) => {
    if (uid) {
      action();
    } else {
      setShowLoginPrompt(true);
    }
  };

  const handleLoginAfterPrompt = () => {
    setShowLoginPrompt(false);
    setShowLogin(true);
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />
      <PageTitleSetter />


      {!hideLayout && (
        <Header
          onLoginClick={() => setShowLogin(true)}
          onProfileClick={() => setShowProfile(true)}
          onMyCardsClick={() => protectedAction(() => setShowMyCardsPopup(true))}
          onAiClick={() => protectedAction(() => navigate("/hisave-ai"))}
          onCartClick={() => protectedAction(() => navigate("/voucher"))}
        />

      )}

      <div className={!hideLayout ? "content-offset" : ""}>
        <Routes>
          <Route path="/" element={
             <Home 
               onShowMyCards={() => protectedAction(() => setShowMyCardsPopup(true))} 
               onAiClick={() => protectedAction(() => navigate("/hisave-ai"))}
               onPromptAuth={() => setShowLoginPrompt(true)}
             />
          } />
          <Route path="/voucher" element={<VoucherPage />} />
          <Route
            path="/offer-details/:offerId"
            element={<CardDetails onLoginClick={() => setShowLogin(true)} />}
          />
           <Route
            path="/hisave-ai/*"
            element={
              <HisaveAiPage
                onShowMyCards={() => protectedAction(() => setShowMyCardsPopup(true))}
                onPromptAuth={() => setShowLoginPrompt(true)}
              />
            }
          />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-conditions" element={<TermsConditions />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
          <Route path="/payment-status" element={<PaymentStatus />} />
          <Route path="/add-card" element={<AddCardPage />} />
          <Route path="/udyog-plus" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {!hideLayout && <Footer />}
        <MyCardsPopup
        isOpen={showMyCardsPopup}
        onClose={() => setShowMyCardsPopup(false)}
      />

      <LoginPromptModal
        isOpen={showLoginPrompt}
        onClose={() => setShowLoginPrompt(false)}
        onContinue={handleLoginAfterPrompt}
      />

      {showLogin && <LoginPopup onClose={() => setShowLogin(false)} />}
      {showProfile && <EditProfileModal onClose={() => setShowProfile(false)} />}
    </>
  );
};


const App = () => {
  return (
     <Router>
    <AuthProvider>
        <SearchProvider>
          <UserCardProvider>
          <CartProvider>
          <AiProvider>
            
              <Layout />
            
          </AiProvider>
          </CartProvider>
          </UserCardProvider>

        </SearchProvider>
    </AuthProvider>
    </Router>
  );
};

export default App;
