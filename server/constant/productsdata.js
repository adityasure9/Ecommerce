// Seed catalog. Prices are in whole US dollars; images live in client/public/products.
const productsdata = [
  {
    id: "product1",
    category: "Electronics",
    url: "/products/product1.svg",
    detailsUrl: "/products/product1.svg",
    title: { shortTitle: "Wireless Earbuds", longTitle: "Noise-Cancelling Wireless Earbuds with Charging Case" },
    price: { mrp: 129, cost: 89, discount: "31%" },
    description: "Active noise cancelling, 30-hour battery with the case, and a snug fit for workouts.",
    discount: "Up to 30% off",
    tagline: "Best seller"
  },
  {
    id: "product2",
    category: "Electronics",
    url: "/products/product2.svg",
    detailsUrl: "/products/product2.svg",
    title: { shortTitle: "Smart Watch", longTitle: "Fitness Smart Watch with Heart-Rate and Sleep Tracking" },
    price: { mrp: 199, cost: 149, discount: "25%" },
    description: "Tracks steps, heart rate and sleep, shows notifications and lasts a week per charge.",
    discount: "Save $50",
    tagline: "Top rated"
  },
  {
    id: "product3",
    category: "Electronics",
    url: "/products/product3.svg",
    detailsUrl: "/products/product3.svg",
    title: { shortTitle: "Bluetooth Speaker", longTitle: "Portable Waterproof Bluetooth Speaker" },
    price: { mrp: 79, cost: 49, discount: "38%" },
    description: "Loud, clear sound in a pocket-sized, waterproof body. 12 hours of playback.",
    discount: "Deal of the day",
    tagline: "Limited time"
  },
  {
    id: "product4",
    category: "Computers",
    url: "/products/product4.svg",
    detailsUrl: "/products/product4.svg",
    title: { shortTitle: "Mechanical Keyboard", longTitle: "Compact Mechanical Keyboard with Backlight" },
    price: { mrp: 99, cost: 69, discount: "30%" },
    description: "Tactile switches, white backlight and a compact 75% layout that saves desk space.",
    discount: "Up to 30% off",
    tagline: "New arrival"
  },
  {
    id: "product5",
    category: "Computers",
    url: "/products/product5.svg",
    detailsUrl: "/products/product5.svg",
    title: { shortTitle: "Wireless Mouse", longTitle: "Ergonomic Wireless Mouse, Silent Clicks" },
    price: { mrp: 39, cost: 24, discount: "38%" },
    description: "Comfortable shape, silent buttons and an 18-month battery life.",
    discount: "Under $25",
    tagline: "Everyday pick"
  },
  {
    id: "product6",
    category: "Home",
    url: "/products/product6.svg",
    detailsUrl: "/products/product6.svg",
    title: { shortTitle: "Coffee Maker", longTitle: "12-Cup Programmable Coffee Maker" },
    price: { mrp: 89, cost: 59, discount: "34%" },
    description: "Set it the night before and wake up to fresh coffee. Keeps warm for two hours.",
    discount: "Save $30",
    tagline: "Kitchen favorite"
  },
  {
    id: "product7",
    category: "Home",
    url: "/products/product7.svg",
    detailsUrl: "/products/product7.svg",
    title: { shortTitle: "Desk Lamp", longTitle: "LED Desk Lamp with Wireless Charger" },
    price: { mrp: 59, cost: 35, discount: "41%" },
    description: "Five brightness levels, three colour temperatures and a built-in phone charger.",
    discount: "Up to 40% off",
    tagline: "Work from home"
  },
  {
    id: "product8",
    category: "Fashion",
    url: "/products/product8.svg",
    detailsUrl: "/products/product8.svg",
    title: { shortTitle: "Running Shoes", longTitle: "Lightweight Breathable Running Shoes" },
    price: { mrp: 110, cost: 75, discount: "32%" },
    description: "Cushioned sole and breathable mesh for long runs and everyday wear.",
    discount: "Up to 30% off",
    tagline: "Trending"
  },
  {
    id: "product9",
    category: "Fashion",
    url: "/products/product9.svg",
    detailsUrl: "/products/product9.svg",
    title: { shortTitle: "Backpack", longTitle: "Water-Resistant Laptop Backpack, 15.6 inch" },
    price: { mrp: 69, cost: 45, discount: "35%" },
    description: "Padded laptop sleeve, USB charging port and plenty of pockets.",
    discount: "Save $24",
    tagline: "Back to school"
  },
  {
    id: "product10",
    category: "Books",
    url: "/products/product10.svg",
    detailsUrl: "/products/product10.svg",
    title: { shortTitle: "Notebook Set", longTitle: "Hardcover Dotted Notebook, Pack of 3" },
    price: { mrp: 29, cost: 18, discount: "38%" },
    description: "Thick, smooth paper that takes fountain pens without bleeding.",
    discount: "Under $20",
    tagline: "Gift idea"
  }
];

module.exports = productsdata;
