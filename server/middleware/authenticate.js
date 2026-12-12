const jwt = require("jsonwebtoken");
const USER = require("../models/userSchema");

const COOKIE_NAME = "shop_session";

// Lets a request through only if it carries a valid, unrevoked session cookie.
async function authenticate(req, res, next) {
  try {
    const token = req.cookies[COOKIE_NAME];
    if (!token) {
      return res.status(401).json({ error: "Please sign in" });
    }
    const payload = jwt.verify(token, process.env.KEY);
    const user = await USER.findOne({ _id: payload._id, "tokens.token": token });
    if (!user) {
      return res.status(401).json({ error: "Please sign in" });
    }
    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    res.status(401).json({ error: "Please sign in" });
  }
}

module.exports = { authenticate, COOKIE_NAME };
