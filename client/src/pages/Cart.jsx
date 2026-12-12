import { useState } from "react";
import { Link } from "react-router";
import { api, asset, DEMO } from "../api";
import { useAccount } from "../context/AccountContext";
import { FREE_SHIPPING_OVER, money } from "../constants";

export default function Cart() {
  const { user, ready, cart, count, subtotal, removeFromCart } = useAccount();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!ready) return <p className="status">Loading…</p>;

  if (!user) {
    return (
      <div className="panel empty-cart">
        <h1>Your cart is empty</h1>
        <p>Sign in to see the items you added.</p>
        <Link to="/login" state={{ from: "/cart" }} className="btn btn-yellow inline">
          Sign in to your account
        </Link>
        <Link to="/register" className="btn btn-light inline">
          Sign up now
        </Link>
      </div>
    );
  }

  const checkout = async () => {
    setBusy(true);
    setError("");
    try {
      const { url } = await api("/checkout", { method: "POST" });
      window.location.assign(url);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="panel empty-cart">
        <h1>Your cart is empty</h1>
        <Link to="/">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="cart">
      <section className="panel cart-items">
        <h1>Shopping Cart</h1>
        <p className="price-heading">Price</p>
        {cart.map(item => (
          <div className="cart-item" key={item.id}>
            <Link to={`/product/${item.id}`} className="cart-thumb">
              <img src={asset(item.url)} alt={item.title.shortTitle} />
            </Link>
            <div className="cart-item-info">
              <Link to={`/product/${item.id}`}>
                <h3>{item.title.longTitle}</h3>
              </Link>
              <p className="in-stock">In stock</p>
              <p className="small">Qty: {item.qty}</p>
              <button type="button" className="link-button" onClick={() => removeFromCart(item.id)}>
                Delete
              </button>
            </div>
            <strong className="cart-item-price">{money(item.price.cost * item.qty)}</strong>
          </div>
        ))}
        <p className="subtotal">
          Subtotal ({count} {count === 1 ? "item" : "items"}): <strong>{money(subtotal)}</strong>
        </p>
      </section>

      <aside className="panel checkout-box">
        {subtotal >= FREE_SHIPPING_OVER && <p className="free-shipping">Your order qualifies for FREE delivery.</p>}
        <p className="subtotal">
          Subtotal ({count} {count === 1 ? "item" : "items"}): <strong>{money(subtotal)}</strong>
        </p>
        <button type="button" className="btn btn-yellow" onClick={checkout} disabled={busy}>
          {busy ? "Placing order…" : "Proceed to checkout"}
        </button>
        <p className="small muted">
          {DEMO
            ? "Demo: payment is simulated. The full app sends you to Stripe Checkout."
            : "You’ll pay on Stripe’s secure page. Test card: 4242 4242 4242 4242."}
        </p>
        {error && <p className="status error">{error}</p>}
      </aside>
    </div>
  );
}
