require("dotenv").config({ quiet: true });
const connectDB = require("./db/conn");
const DefaultData = require("./defaultdata");
const createApp = require("./app");

const port = process.env.PORT || 8005;
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

if (!process.env.KEY) {
  console.error("KEY is not set. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

const stripe = process.env.STRIPE_SECRET_KEY
  ? require("stripe")(process.env.STRIPE_SECRET_KEY)
  : null;

if (!stripe) {
  console.warn("STRIPE_SECRET_KEY is not set: checkout is disabled.");
}

async function start() {
  await connectDB(process.env.DATABASE);
  await DefaultData();
  createApp({ stripe, clientUrl }).listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

start().catch(error => {
  console.error(error);
  process.exit(1);
});
