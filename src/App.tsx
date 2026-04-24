import { Suspense, lazy, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';

import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


import { AuthProvider, useAuth } from './context/AuthContext';
import { SearchProvider } from './context/SearchContext';
import { AiProvider } from "./ai/context/AiContext";
import { CartProvider } from './context/CartContext';


import Footer from './components/footer';
import Header from './components/header';
import PageTitleSetter from './components/PageTitle';
import { UserCardProvider } from "./context/UserCardContext";
import MyCardsPopup from "./components/MyCardsPopup";
import LoginPromptModal from "./components/LoginPromptModal";
import FloatingGetApp from './components/FloatingGetApp';


// Lazy Loaded Pages
const Home = lazy(() => import('./pages/Homepage'));
const CardDetails = lazy(() => import('./pages/OfferDetailsPage'));
const VoucherPage = lazy(() => import('./pages/VoucherPage'));
const LoginPopup = lazy(() => import('./pages/LoginPage')); 
const EditProfileModal = lazy(() => import('./components/profile'));
const HisaveAiPage = lazy(() => import("./pages/HisaveAiPage"));
const PricingPage = lazy(() => import('./pages/PricingPage'));
const PaymentStatus = lazy(() => import("./pages/PaymentStatus"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsConditions = lazy(() => import("./pages/TermsConditions"));
const AboutUs = lazy(() => import("./pages/AboutUs"));
const RefundPolicy = lazy(() => import("./pages/RefundPolicy"));
const AddCardPage = lazy(() => import("./pages/AddCardPage"));
const CartPage = lazy(() => import('./pages/CartPage'));
const FeedbackPage = lazy(() => import('./pages/FeedbackPage'));


const RouteLoader = () => (
  <div style={{ 
    height: '60vh', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center',
    background: '#ffffff'
  }}>
    <div style={{ 
      width: '40px', 
      height: '40px', 
      border: '4px solid #f3f3f3', 
      borderTop: '4px solid #f97316', 
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    }} />
    <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
  </div>
);


const Layout = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showMyCardsPopup, setShowMyCardsPopup] = useState(false);
  const [myCardsInitialTab, setMyCardsInitialTab] = useState<"cards" | "add">("cards");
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
      <ToastContainer position="top-right" autoClose={3000} theme="colored" limit={3} />

      <PageTitleSetter />


      {!hideLayout && (
        <Header
          onLoginClick={() => setShowLogin(true)}
          onProfileClick={() => setShowProfile(true)}
          onMyCardsClick={() => protectedAction(() => {
            setMyCardsInitialTab("cards");
            setShowMyCardsPopup(true);
          })}
          onAiClick={() => protectedAction(() => navigate("/hisave-ai"))}
          onCartClick={() => protectedAction(() => navigate("/cart"))}
        />

      )}

      <div className={!hideLayout ? "content-offset" : ""}>
        <Suspense fallback={<RouteLoader />}>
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
                  onShowMyCards={(tab?: "cards" | "add") => protectedAction(() => {
                    setMyCardsInitialTab(tab || "cards");
                    setShowMyCardsPopup(true);
                  })}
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
            <Route path="/cart" element={<CartPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />

            <Route path="/udyog-plus" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>


      {!hideLayout && <Footer />}
        <MyCardsPopup
        isOpen={showMyCardsPopup}
        initialTab={myCardsInitialTab}
        onClose={() => setShowMyCardsPopup(false)}
      />

      <LoginPromptModal
        isOpen={showLoginPrompt}
        onClose={() => setShowLoginPrompt(false)}
        onContinue={handleLoginAfterPrompt}
      />

      <Suspense fallback={null}>
        {showLogin && <LoginPopup onClose={() => setShowLogin(false)} />}
        {showProfile && <EditProfileModal onClose={() => setShowProfile(false)} />}
      </Suspense>

      {!hideLayout && <FloatingGetApp />}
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


