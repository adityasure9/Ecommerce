const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "USER", required: true },
    items: [
      {
        productId: String,
        title: String,
        price: Number,
        qty: Number
      }
    ],
    amount: { type: Number, required: true },
    currency: { type: String, default: "usd" },
    status: { type: String, enum: ["pending", "paid"], default: "pending" },
    stripeSessionId: { type: String, index: true }
  },
  { timestamps: true }
);

const Order = mongoose.model("orders", orderSchema);

module.exports = Order;
