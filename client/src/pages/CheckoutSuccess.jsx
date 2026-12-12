import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { api } from "../api";
import { useAccount } from "../context/AccountContext";
import { money } from "../constants";

export default function CheckoutSuccess() {
  const [params] = useSearchParams();
  const { loadCart } = useAccount();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const sessionId = params.get("session_id");

  useEffect(() => {
    if (!sessionId) {
      setError("Missing payment session.");
      return;
    }
    api(`/checkout/verify?session_id=${encodeURIComponent(sessionId)}`)
      .then(result => {
        setOrder(result);
        loadCart();
      })
      .catch(err => setError(err.message));
  }, [sessionId, loadCart]);

  if (error) {
    return (
      <div className="panel">
        <h1>We couldn’t confirm your payment</h1>
        <p className="status error">{error}</p>
        <Link to="/cart">Back to cart</Link>
      </div>
    );
  }
  if (!order) return <p className="status">Confirming your payment…</p>;

  return (
    <div className="panel success">
      <h1>Order placed, thank you!</h1>
      <p>
        We received {money(order.amount)} for {order.items.length} {order.items.length === 1 ? "item" : "items"}.
      </p>
      <ul>
        {order.items.map(item => (
          <li key={item.productId}>
            {item.qty} × {item.title}
          </li>
        ))}
      </ul>
      <Link to="/orders">View your orders</Link> · <Link to="/">Keep shopping</Link>
    </div>
  );
}
