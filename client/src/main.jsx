import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router";
import { Provider } from "react-redux";
import store from "./store";
import { AccountProvider } from "./context/AccountContext";
import App from "./App";
import { DEMO } from "./api";
import "./App.css";

const Router = DEMO ? HashRouter : BrowserRouter;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <AccountProvider>
        <Router>
          <App />
        </Router>
      </AccountProvider>
    </Provider>
  </StrictMode>
);
