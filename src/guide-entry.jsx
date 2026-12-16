import { createRoot, hydrateRoot } from "react-dom/client";
import Guide from "./Guide.jsx";
import "./reference.css";
import "./guide.css";

const root = document.getElementById("root");
if (root.hasChildNodes() && !new URLSearchParams(location.search).get("ref")) hydrateRoot(root, <Guide />);
else createRoot(root).render(<Guide />);
