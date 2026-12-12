const mongoose = require("mongoose");

async function connectDB(uri) {
  if (!uri) {
    throw new Error("DATABASE is not set. Copy .env.example to .env and fill it in.");
  }
  await mongoose.connect(uri);
  console.log("Database connected");
}

module.exports = connectDB;
