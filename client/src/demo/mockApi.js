// Demo mode: a stand-in for the Express API that runs in the browser.
// Data lives in localStorage and payments are simulated, so the demo can be
// hosted as static files. The real server is in ../../server.
import seed from "../../../server/constant/productsdata.json";

const KEY = "bazaar-demo";

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || { users: [], orders: [], session: null };
  } catch {
    return { users: [], orders: [], session: null };
  }
}

function save(db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    // Private windows can block storage; the demo still works until reload.
  }
}

async function hash(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}

const publicUser = ({ passwordHash, ...rest }) => rest;
const findProduct = id => seed.find(product => product.id === id);
const cartWithProducts = user =>
  user.carts.filter(entry => findProduct(entry.productId)).map(entry => ({ ...findProduct(entry.productId), qty: entry.qty }));

function currentUser(db) {
  const user = db.users.find(u => u._id === db.session);
  if (!user) throw new ApiError(401, "Please sign in");
  return user;
}

export async function mockApi(path, { method = "GET", body } = {}) {
  const url = new URL(path, "http://demo");
  const route = `${method} ${url.pathname}`;
  const db = load();
  let match;

  if (route === "GET /products") {
    const category = url.searchParams.get("category");
    const q = (url.searchParams.get("q") || "").toLowerCase();
    return seed.filter(
      p =>
        (!category || p.category === category) &&
        (!q || `${p.title.shortTitle} ${p.title.longTitle}`.toLowerCase().includes(q))
    );
  }

  if ((match = route.match(/^GET \/products\/(.+)$/))) {
    const product = findProduct(match[1]);
    if (!product) throw new ApiError(404, "Product not found");
    return product;
  }

  if (route === "POST /register") {
    const { fname, email, mobile, password, cpassword } = body;
    if (!fname || !email || !mobile || !password || !cpassword) throw new ApiError(422, "Please fill in every field");
    if (password !== cpassword) throw new ApiError(422, "Passwords do not match");
    const lower = email.toLowerCase();
    if (db.users.some(u => u.email === lower || u.mobile === mobile)) {
      throw new ApiError(422, "An account with this email or mobile already exists");
    }
    const user = { _id: crypto.randomUUID(), fname, email: lower, mobile, carts: [], passwordHash: await hash(password) };
    db.users.push(user);
    save(db);
    return publicUser(user);
  }

  if (route === "POST /login") {
    const user = db.users.find(u => u.email === (body.email || "").toLowerCase());
    if (!user || user.passwordHash !== (await hash(body.password || ""))) {
      throw new ApiError(400, "Invalid email or password");
    }
    db.session = user._id;
    save(db);
    return publicUser(user);
  }

  // Everything below needs a signed-in user.
  const user = currentUser(db);

  if (route === "GET /validuser") return publicUser(user);

  if (route === "POST /logout") {
    db.session = null;
    save(db);
    return { message: "Signed out" };
  }

  if (route === "GET /cart") return cartWithProducts(user);

  if ((match = route.match(/^POST \/cart\/(.+)$/))) {
    if (!findProduct(match[1])) throw new ApiError(404, "Product not found");
    const item = user.carts.find(entry => entry.productId === match[1]);
    if (item) item.qty += 1;
    else user.carts.push({ productId: match[1], qty: 1 });
    save(db);
    return cartWithProducts(user);
  }

  if ((match = route.match(/^DELETE \/cart\/(.+)$/))) {
    user.carts = user.carts.filter(entry => entry.productId !== match[1]);
    save(db);
    return cartWithProducts(user);
  }

  if (route === "POST /checkout") {
    const items = cartWithProducts(user);
    if (items.length === 0) throw new ApiError(400, "Your cart is empty");
    const sessionId = `demo_${Date.now()}`;
    db.orders.push({
      _id: sessionId,
      user: user._id,
      stripeSessionId: sessionId,
      items: items.map(i => ({ productId: i.id, title: i.title.longTitle, price: i.price.cost, qty: i.qty })),
      amount: items.reduce((sum, i) => sum + i.price.cost * i.qty, 0),
      currency: "usd",
      status: "pending",
      createdAt: new Date().toISOString()
    });
    save(db);
    // The real app redirects to Stripe here; the demo skips straight to the success page.
    return { url: `#/checkout/success?session_id=${sessionId}` };
  }

  if (route === "GET /checkout/verify") {
    const order = db.orders.find(o => o.stripeSessionId === url.searchParams.get("session_id") && o.user === user._id);
    if (!order) throw new ApiError(404, "Order not found");
    if (order.status !== "paid") {
      order.status = "paid";
      user.carts = [];
      save(db);
    }
    return order;
  }

  if (route === "GET /orders") {
    return db.orders.filter(o => o.user === user._id && o.status === "paid").reverse();
  }

  throw new ApiError(404, "Not found");
}
