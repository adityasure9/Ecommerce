import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../api";
import { useAccount } from "../context/AccountContext";
import { money } from "../constants";

export default function Orders() {
  const { user, ready } = useAccount();
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    if (user) api("/orders").then(setOrders).catch(() => setOrders([]));
  }, [user]);

  if (!ready) return <p className="status">Loading…</p>;
  if (!user) {
    return (
      <div className="panel">
        <h1>Your orders</h1>
        <p>
          <Link to="/login" state={{ from: "/orders" }}>Sign in</Link> to see your orders.
        </p>
      </div>
    );
  }
  if (!orders) return <p className="status">Loading orders…</p>;

  return (
    <div className="panel">
      <h1>Your orders</h1>
      {orders.length === 0 && <p>No orders yet.</p>}
      {orders.map(order => (
        <div className="order" key={order._id}>
          <div className="order-head">
            <span>Placed {new Date(order.createdAt).toLocaleDateString()}</span>
            <strong>{money(order.amount)}</strong>
          </div>
          <ul>
            {order.items.map(item => (
              <li key={item.productId}>
                {item.qty} × {item.title}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
