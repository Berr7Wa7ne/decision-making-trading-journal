import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { registerSW } from "virtual:pwa-register";

// Register service worker
registerSW({
  onNeedRefresh() {
    console.log("[PWA] New content available, will update on next load");
  },
  onOfflineReady() {
    console.log("[PWA] App is ready for offline use");
  },
});

// Default to dark mode
document.documentElement.classList.add("dark");

createRoot(document.getElementById("root")!).render(<App />);
