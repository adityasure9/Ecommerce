const mongoose = require("mongoose");

const productsSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  url: String,
  detailsUrl: String,
  title: {
    shortTitle: String,
    longTitle: String
  },
  // Prices are in whole currency units (for example dollars); Stripe gets cents.
  price: {
    mrp: Number,
    cost: { type: Number, required: true },
    discount: String
  },
  description: String,
  discount: String,
  tagline: String
});

const Products = mongoose.model("products", productsSchema);

module.exports = Products;
