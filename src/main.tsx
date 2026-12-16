/// <reference types="vite-plugin-pwa/client" />
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./globals.css";
import { registerSW } from "virtual:pwa-register";

createRoot(document.getElementById("root")!).render(<App />);

const updateSW = registerSW({
  immediate: true,
  onRegisteredSW(_swUrl, registration) {
    // Poll for a new version periodically in case the tab stays open a long time
    if (registration) {
      setInterval(() => registration.update(), 60 * 1000);
    }
  },
  onRegisterError(error) {
    console.error("Service worker registration failed:", error);
  },
});
