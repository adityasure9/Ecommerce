const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const createRouter = require("./routes/router");

// Builds the Express app. `stripe` is optional so the shop runs without payments set up.
function createApp({ stripe = null, clientUrl = "http://localhost:5173" } = {}) {
  const app = express();

  app.use(express.json());
  app.use(cookieParser());
  app.use(cors({ origin: clientUrl, credentials: true }));

  app.get("/api/health", (req, res) => res.json({ ok: true }));
  app.use("/api", createRouter({ stripe, clientUrl }));

  app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  });

  return app;
}

module.exports = createApp;
