# Bazaar: MERN E-commerce Store

A full-stack shopping site built with MongoDB, Express, React and Node.js, with real payments through Stripe Checkout (test mode).

**Live demo:** https://adityasure.netlify.app/shop/

The live demo is a static build of the same React app in demo mode: an in-browser stand-in for the API keeps accounts, carts and orders in your browser's storage, and payment is simulated. Run it locally (below) for the real Express, MongoDB and Stripe flow.

## Features

- **Accounts:** sign up and sign in. Passwords are hashed with bcrypt; sessions are JWTs in an httpOnly cookie and can be revoked on sign-out.
- **Catalog:** products stored in MongoDB and seeded on start, with category filters and search.
- **Cart:** add, increase and remove items; the cart is saved on your account.
- **Payments:** checkout creates a Stripe Checkout session. Prices are read from the database, never trusted from the browser. After payment the order is verified with Stripe, marked paid and the cart is cleared.
- **Orders:** a page listing your paid orders.
- **Responsive:** works on phones and desktops.

## Tech stack

| Layer | Tools |
|---|---|
| Front end | React 19, React Router 7, Redux Toolkit, Context API, Vite |
| Back end | Node.js, Express, Mongoose |
| Auth | bcryptjs, jsonwebtoken, cookie-parser |
| Payments | Stripe Checkout |
| Database | MongoDB (local or Atlas) |
| Tests | Node test runner, Supertest, mongodb-memory-server |

## Project structure

```
server/
  server.js            entry point: connects to MongoDB, seeds products, starts the API
  app.js               Express app (routes are mounted under /api)
  db/conn.js           database connection
  models/              User, Product and Order schemas
  routes/router.js     products, auth, cart, checkout and orders endpoints
  middleware/          cookie-based authentication
  constant/            seed product data
  tests/               API tests (in-memory MongoDB, fake Stripe)
client/
  src/pages/           Home, ProductDetail, Cart, SignIn, SignUp, CheckoutSuccess, Orders
  src/components/      Navbar, CategoryBar, ProductCard, Footer
  src/features/        Redux slice for products
  src/context/         signed-in user and cart
  src/demo/            in-browser API used by the demo build
  public/products/     product images
```

## API

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/products` | | List products (`?category=`, `?q=`) |
| GET | `/api/products/:id` | | One product |
| POST | `/api/register` | | Create an account |
| POST | `/api/login` | | Sign in (sets the session cookie) |
| GET | `/api/validuser` | ✓ | Current user |
| POST | `/api/logout` | ✓ | Sign out |
| GET | `/api/cart` | ✓ | Cart with product details |
| POST | `/api/cart/:id` | ✓ | Add one of a product |
| DELETE | `/api/cart/:id` | ✓ | Remove a product |
| POST | `/api/checkout` | ✓ | Start Stripe Checkout, returns its URL |
| GET | `/api/checkout/verify?session_id=` | ✓ | Confirm payment and close the order |
| GET | `/api/orders` | ✓ | Paid orders |

## Running locally

You need Node.js 20+ and a MongoDB database (local, or a free MongoDB Atlas cluster).

1. Configure the API:

   ```bash
   cd server
   cp .env.example .env
   ```

   Fill in `DATABASE` and a long random `KEY`. For payments, add a Stripe **test** secret key (`sk_test_...`) from the Stripe dashboard. Without it the shop still works, but checkout is disabled. Never commit `.env`.

2. Start the API on port 8005:

   ```bash
   npm install
   npm start
   ```

3. In a second terminal, start the React app on port 5173:

   ```bash
   cd client
   npm install
   npm run dev
   ```

4. Open http://localhost:5173. To test a payment, use card `4242 4242 4242 4242` with any future expiry date and any CVC.

## Demo build

```bash
cd client
npm run build:demo
```

This builds the app with `VITE_DEMO=true` into `client/dist-demo`. It uses hash URLs and relative paths, so the folder can be hosted from any static host or sub-folder.

## Tests

```bash
cd server
npm test
```

The tests start an in-memory MongoDB and use a fake Stripe client, so they need no accounts or network keys.
