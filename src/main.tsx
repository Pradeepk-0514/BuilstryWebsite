import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "swiper/css";
import "./styles/fonts.css";
import "./styles/ordix.css";
import "./styles/overrides.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
