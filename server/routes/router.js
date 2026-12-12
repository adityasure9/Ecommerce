const express = require("express");
const bcrypt = require("bcryptjs");
const Products = require("../models/productsSchema");
const USER = require("../models/userSchema");
const Order = require("../models/orderSchema");
const { authenticate, COOKIE_NAME } = require("../middleware/authenticate");

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: SEVEN_DAYS
});

// Joins a user's cart entries with current product data.
async function cartWithProducts(user) {
  const ids = user.carts.map(entry => entry.productId);
  const products = await Products.find({ id: { $in: ids } }).lean();
  const byId = new Map(products.map(product => [product.id, product]));
  return user.carts
    .filter(entry => byId.has(entry.productId))
    .map(entry => ({ ...byId.get(entry.productId), qty: entry.qty }));
}

function createRouter({ stripe, clientUrl }) {
  const router = express.Router();

  // ---- Products ----
  router.get("/products", async (req, res, next) => {
    try {
      const filter = {};
      if (req.query.category) filter.category = req.query.category;
      if (req.query.q) {
        const pattern = new RegExp(req.query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        filter.$or = [{ "title.shortTitle": pattern }, { "title.longTitle": pattern }];
      }
      const products = await Products.find(filter).sort({ _id: 1 }).lean();
      res.json(products);
    } catch (error) {
      next(error);
    }
  });

  router.get("/products/:id", async (req, res, next) => {
    try {
      const product = await Products.findOne({ id: req.params.id }).lean();
      if (!product) return res.status(404).json({ error: "Product not found" });
      res.json(product);
    } catch (error) {
      next(error);
    }
  });

  // ---- Accounts ----
  router.post("/register", async (req, res, next) => {
    const { fname, email, mobile, password, cpassword } = req.body;
    if (!fname || !email || !mobile || !password || !cpassword) {
      return res.status(422).json({ error: "Please fill in every field" });
    }
    if (password !== cpassword) {
      return res.status(422).json({ error: "Passwords do not match" });
    }
    try {
      const exists = await USER.findOne({ $or: [{ email: email.toLowerCase() }, { mobile }] });
      if (exists) {
        return res.status(422).json({ error: "An account with this email or mobile already exists" });
      }
      const user = await new USER({ fname, email, mobile, password }).save();
      res.status(201).json(user);
    } catch (error) {
      if (error.name === "ValidationError") {
        return res.status(422).json({ error: error.message });
      }
      next(error);
    }
  });

  router.post("/login", async (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Please enter your email and password" });
    }
    try {
      const user = await USER.findOne({ email: email.toLowerCase() });
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(400).json({ error: "Invalid email or password" });
      }
      const token = await user.generateAuthtoken();
      res.cookie(COOKIE_NAME, token, cookieOptions());
      res.json(user);
    } catch (error) {
      next(error);
    }
  });

  router.get("/validuser", authenticate, (req, res) => {
    res.json(req.user);
  });

  router.post("/logout", authenticate, async (req, res, next) => {
    try {
      req.user.tokens = req.user.tokens.filter(entry => entry.token !== req.token);
      await req.user.save();
      res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined });
      res.json({ message: "Signed out" });
    } catch (error) {
      next(error);
    }
  });

  // ---- Cart ----
  router.get("/cart", authenticate, async (req, res, next) => {
    try {
      res.json(await cartWithProducts(req.user));
    } catch (error) {
      next(error);
    }
  });

  router.post("/cart/:id", authenticate, async (req, res, next) => {
    try {
      const product = await Products.findOne({ id: req.params.id });
      if (!product) return res.status(404).json({ error: "Product not found" });
      await req.user.addcartdata(product.id);
      res.status(201).json(await cartWithProducts(req.user));
    } catch (error) {
      next(error);
    }
  });

  router.delete("/cart/:id", authenticate, async (req, res, next) => {
    try {
      await req.user.removecartdata(req.params.id);
      res.json(await cartWithProducts(req.user));
    } catch (error) {
      next(error);
    }
  });

  // ---- Payments (Stripe Checkout) ----
  router.post("/checkout", authenticate, async (req, res, next) => {
    if (!stripe) {
      return res.status(503).json({ error: "Payments are not configured. Set STRIPE_SECRET_KEY." });
    }
    try {
      const items = await cartWithProducts(req.user);
      if (items.length === 0) {
        return res.status(400).json({ error: "Your cart is empty" });
      }
      const currency = (process.env.CURRENCY || "usd").toLowerCase();
      // Prices come from the database, never from the browser.
      const lineItems = items.map(item => ({
        quantity: item.qty,
        price_data: {
          currency,
          unit_amount: Math.round(item.price.cost * 100),
          product_data: { name: item.title.longTitle }
        }
      }));
      const amount = items.reduce((sum, item) => sum + item.price.cost * item.qty, 0);

      const order = await Order.create({
        user: req.user._id,
        items: items.map(item => ({
          productId: item.id,
          title: item.title.longTitle,
          price: item.price.cost,
          qty: item.qty
        })),
        amount,
        currency
      });

      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: lineItems,
        customer_email: req.user.email,
        client_reference_id: order._id.toString(),
        metadata: { orderId: order._id.toString() },
        success_url: `${clientUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${clientUrl}/cart`
      });

      order.stripeSessionId = session.id;
      await order.save();
      res.json({ url: session.url });
    } catch (error) {
      next(error);
    }
  });

  router.get("/checkout/verify", authenticate, async (req, res, next) => {
    if (!stripe) {
      return res.status(503).json({ error: "Payments are not configured. Set STRIPE_SECRET_KEY." });
    }
    try {
      const sessionId = req.query.session_id;
      if (!sessionId) return res.status(400).json({ error: "session_id is required" });

      const order = await Order.findOne({ stripeSessionId: sessionId, user: req.user._id });
      if (!order) return res.status(404).json({ error: "Order not found" });

      if (order.status !== "paid") {
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        if (session.payment_status !== "paid") {
          return res.status(402).json({ error: "Payment not completed", order });
        }
        order.status = "paid";
        await order.save();
        req.user.carts = [];
        await req.user.save();
      }
      res.json(order);
    } catch (error) {
      next(error);
    }
  });

  router.get("/orders", authenticate, async (req, res, next) => {
    try {
      const orders = await Order.find({ user: req.user._id, status: "paid" })
        .sort({ createdAt: -1 })
        .lean();
      res.json(orders);
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = createRouter;
