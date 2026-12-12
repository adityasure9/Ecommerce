export const STORE_NAME = "Bazaar";

export const CATEGORIES = ["All", "Electronics", "Computers", "Home", "Fashion", "Books"];

const formatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const money = amount => formatter.format(amount);

export const FREE_SHIPPING_OVER = 35;
