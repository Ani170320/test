import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import 'bootstrap/dist/css/bootstrap.min.css'; 
import 'react-datepicker/dist/react-datepicker.css';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

// Auto-reload the page when a new version is deployed and old chunks are missing
window.addEventListener('error', (e) => {
  const message =
    typeof e.message === 'string'
      ? e.message
      : typeof e.error?.message === 'string'
      ? e.error.message
      : '';

  if (message.includes('Loading chunk') || message.includes('CSS chunk')) {
    window.location.reload();
  }
}, true);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)


