import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// PWA Service Worker Registration
if ('serviceWorker' in navigator) {
  import('virtual:pwa-register').then(({ registerSW }) => {
    registerSW({
      onNeedRefresh() {
        const update = confirm('Nova versão disponível! Atualizar?');
        if (update) {
          registerSW({ immediate: true });
        }
      },
      onOfflineReady() {
        console.log('App pronta para uso offline');
      },
    });
  });
}
