// src/index.js
import React from "react";
import ReactDOM from "react-dom/client";   // ✅ correct import for React 18
import { BrowserRouter } from "react-router-dom";  // ✅ Router import
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";   // ✅ Import web vitals

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <BrowserRouter
    future={{
      v7_startTransition: true,
      v7_relativeSplatPath: true,
    }}
  >
    <React.StrictMode>
      <App />
    </React.StrictMode>
  </BrowserRouter>
);

// Optional performance logging
reportWebVitals();
