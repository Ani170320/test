import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';

import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { SearchProvider } from './context/SearchContext';
import { AiProvider } from "./ai/context/AiContext";

import Home from './pages/Homepage';
import Footer from './components/footer';
import Header from './components/header';
import CartPage from './pages/CartPage';
import CardDetails from './pages/OfferDetailsPage';
import VoucherPage from './pages/VoucherPage';
import LoginPopup from './pages/LoginPage'; 
import EditProfileModal from './components/profile';
import PageTitleSetter from './components/PageTitle';
import HisaveAiPage from "./pages/HisaveAiPage";
import PricingPage from './pages/PricingPage';
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/TermsConditions";
import AboutUs from "./pages/AboutUs";
import RefundPolicy from "./pages/RefundPolicy";


const Layout = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const location = useLocation();

  const hideLayout =
  location.pathname === "/hisave-ai" || location.pathname === "/pricing";

  return (
    <>
      <PageTitleSetter />

      {!hideLayout && (
        <Header
          onLoginClick={() => setShowLogin(true)}
          onProfileClick={() => setShowProfile(true)}
        />
      )}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/voucher" element={<VoucherPage />} />
        <Route
          path="/offer-details/:offerId"
          element={<CardDetails onLoginClick={() => setShowLogin(true)} />}
        />
        <Route path="/hisave-ai" element={<HisaveAiPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-conditions" element={<TermsConditions />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
      </Routes>

      {!hideLayout && <Footer />}

      {showLogin && <LoginPopup onClose={() => setShowLogin(false)} />}
      {showProfile && <EditProfileModal onClose={() => setShowProfile(false)} />}
    </>
  );
};


const App = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <SearchProvider>
          <AiProvider>
            <Router>
              <Layout />
            </Router>
          </AiProvider>
        </SearchProvider>
      </CartProvider>
    </AuthProvider>
  );
};

export default App;