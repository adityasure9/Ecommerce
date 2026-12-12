const { describe, test, before, after, beforeEach, mock } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const createApp = require("../app");
const DefaultData = require("../defaultdata");
const Order = require("../models/orderSchema");

process.env.KEY = "test-secret";

// Stands in for the Stripe SDK so tests never touch the network.
function fakeStripe() {
  const sessions = new Map();
  return {
    sessions,
    checkout: {
      sessions: {
        create: mock.fn(async params => {
          const id = `cs_test_${sessions.size + 1}`;
          const session = { id, url: `https://checkout.stripe.test/${id}`, payment_status: "unpaid", params };
          sessions.set(id, session);
          return session;
        }),
        retrieve: mock.fn(async id => sessions.get(id))
      }
    }
  };
}

let mongo;
let stripe;
let app;

const user = {
  fname: "Test User",
  email: "test@example.com",
  mobile: "5551234567",
  password: "secret123",
  cpassword: "secret123"
};

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await DefaultData();
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(() => {
  stripe = fakeStripe();
  app = createApp({ stripe, clientUrl: "http://localhost:5173" });
});

async function signIn() {
  const agent = request.agent(app);
  await agent.post("/api/register").send(user);
  const res = await agent.post("/api/login").send({ email: user.email, password: user.password });
  assert.equal(res.status, 200);
  return agent;
}

const ids = products => products.map(p => p.id);

describe("products", () => {
  test("lists the seeded catalog", async () => {
    const res = await request(app).get("/api/products");
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 10);
  });

  test("seeding twice does not duplicate products", async () => {
    await DefaultData();
    const res = await request(app).get("/api/products");
    assert.equal(res.body.length, 10);
  });

  test("filters by category and search text", async () => {
    const byCategory = await request(app).get("/api/products?category=Computers");
    assert.deepEqual(ids(byCategory.body), ["product4", "product5"]);
    const bySearch = await request(app).get("/api/products?q=coffee");
    assert.deepEqual(ids(bySearch.body), ["product6"]);
  });

  test("returns one product or 404", async () => {
    const one = await request(app).get("/api/products/product1");
    assert.equal(one.body.title.shortTitle, "Wireless Earbuds");
    assert.equal((await request(app).get("/api/products/nope")).status, 404);
  });
});

describe("accounts", () => {
  test("rejects mismatched passwords", async () => {
    const res = await request(app)
      .post("/api/register")
      .send({ ...user, email: "x@example.com", cpassword: "other" });
    assert.equal(res.status, 422);
  });

  test("registers without leaking the password hash", async () => {
    const res = await request(app)
      .post("/api/register")
      .send({ ...user, email: "new@example.com", mobile: "5550000000" });
    assert.equal(res.status, 201);
    assert.equal(res.body.password, undefined);
    assert.equal(res.body.cpassword, undefined);
    assert.equal(res.body.tokens, undefined);
  });

  test("rejects duplicate accounts and bad logins", async () => {
    await request(app).post("/api/register").send(user);
    assert.equal((await request(app).post("/api/register").send(user)).status, 422);
    const bad = await request(app).post("/api/login").send({ email: user.email, password: "wrong" });
    assert.equal(bad.status, 400);
  });

  test("login sets an httpOnly cookie; logout revokes it", async () => {
    const agent = request.agent(app);
    await agent.post("/api/register").send(user);
    const login = await agent.post("/api/login").send({ email: user.email, password: user.password });
    assert.match(login.headers["set-cookie"][0], /HttpOnly/);

    const me = await agent.get("/api/validuser");
    assert.equal(me.status, 200);
    assert.equal(me.body.email, user.email);

    assert.equal((await agent.post("/api/logout")).status, 200);
    assert.equal((await agent.get("/api/validuser")).status, 401);
  });

  test("protected routes need a session", async () => {
    assert.equal((await request(app).get("/api/cart")).status, 401);
    assert.equal((await request(app).post("/api/checkout")).status, 401);
  });
});

describe("cart and checkout", () => {
  test("adds, increments and removes cart items", async () => {
    const agent = await signIn();
    assert.equal((await agent.post("/api/cart/product1")).status, 201);
    const res = await agent.post("/api/cart/product1");
    assert.equal(res.body.length, 1);
    assert.equal(res.body[0].qty, 2);

    await agent.post("/api/cart/product3");
    const removed = await agent.delete("/api/cart/product1");
    assert.equal(removed.status, 200);
    assert.deepEqual(ids(removed.body), ["product3"]);
    assert.equal((await agent.post("/api/cart/missing")).status, 404);
    await agent.delete("/api/cart/product3");
  });

  test("refuses to check out an empty cart", async () => {
    const agent = await signIn();
    assert.equal((await agent.post("/api/checkout")).status, 400);
  });

  test("creates a Stripe session from database prices and confirms payment", async () => {
    const agent = await signIn();
    await agent.post("/api/cart/product1"); // $89
    await agent.post("/api/cart/product1");
    await agent.post("/api/cart/product5"); // $24

    const checkout = await agent.post("/api/checkout");
    assert.equal(checkout.status, 200);
    assert.match(checkout.body.url, /^https:\/\/checkout\.stripe\.test\//);

    const params = stripe.checkout.sessions.create.mock.calls[0].arguments[0];
    assert.equal(params.mode, "payment");
    assert.deepEqual(
      params.line_items.map(item => [item.quantity, item.price_data.unit_amount]),
      [[2, 8900], [1, 2400]]
    );
    assert.ok(params.success_url.includes("{CHECKOUT_SESSION_ID}"));

    const order = await Order.findOne({ stripeSessionId: "cs_test_1" });
    assert.equal(order.amount, 202);
    assert.equal(order.status, "pending");

    // Not paid yet.
    assert.equal((await agent.get("/api/checkout/verify?session_id=cs_test_1")).status, 402);

    stripe.sessions.get("cs_test_1").payment_status = "paid";
    const verified = await agent.get("/api/checkout/verify?session_id=cs_test_1");
    assert.equal(verified.status, 200);
    assert.equal(verified.body.status, "paid");
    assert.deepEqual((await agent.get("/api/cart")).body, []);

    const orders = await agent.get("/api/orders");
    assert.equal(orders.body.length, 1);
  });

  test("checkout returns 503 when Stripe is not configured", async () => {
    const noStripe = request.agent(createApp({ stripe: null }));
    await noStripe.post("/api/login").send({ email: user.email, password: user.password });
    await noStripe.post("/api/cart/product2");
    assert.equal((await noStripe.post("/api/checkout")).status, 503);
  });
});
