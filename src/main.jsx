import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import "lenis/dist/lenis.css";
import "./reference.css";
import "./motion.css";

const root = document.getElementById("root");
if (root.hasChildNodes()) {
  hydrateRoot(root, <App />);
} else {
  createRoot(root).render(<App />);
}
