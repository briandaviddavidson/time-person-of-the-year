import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Remove any service worker registered by earlier versions of the app.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.ready.then((registration) => registration.unregister()).catch(() => {});
}
