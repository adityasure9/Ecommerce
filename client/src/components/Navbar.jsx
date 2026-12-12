import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useAccount } from "../context/AccountContext";
import { STORE_NAME } from "../constants";

export default function Navbar() {
  const { user, count, logout } = useAccount();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");
  const navigate = useNavigate();

  useEffect(() => {
    setQuery(params.get("q") || "");
  }, [params]);

  const search = event => {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}` : "/");
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand" aria-label={`${STORE_NAME} home`}>
        <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
          <path d="M18 24h28l-3 22H21z" fill="#febd69" />
          <path d="M25 24a7 7 0 0 1 14 0" fill="none" stroke="#febd69" strokeWidth="4" />
        </svg>
        <span>{STORE_NAME}</span>
      </Link>

      <form className="search" onSubmit={search} role="search">
        <input
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Search products"
          aria-label="Search products"
        />
        <button type="submit" aria-label="Search">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
            <path d="M15 15l5.5 5.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </button>
      </form>

      <nav className="nav-links">
        {user ? (
          <div className="nav-item account">
            <span className="small">Hello, {user.fname.split(" ")[0]}</span>
            <button type="button" className="link-button" onClick={logout}>
              Sign out
            </button>
          </div>
        ) : (
          <Link to="/login" className="nav-item">
            <span className="small">Hello, sign in</span>
            <strong>Account</strong>
          </Link>
        )}
        <Link to="/orders" className="nav-item hide-mobile">
          <span className="small">Returns</span>
          <strong>&amp; Orders</strong>
        </Link>
        <Link to="/cart" className="nav-item cart-link" aria-label={`Cart, ${count} items`}>
          <span className="cart-icon">
            <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">
              <path
                d="M3 6h4l3.2 14.5a2 2 0 0 0 2 1.5h11.6a2 2 0 0 0 2-1.5L28 11H9"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <circle cx="13" cy="27" r="2" fill="currentColor" />
              <circle cx="24" cy="27" r="2" fill="currentColor" />
            </svg>
            <span className="cart-count">{count}</span>
          </span>
          <strong>Cart</strong>
        </Link>
      </nav>
    </header>
  );
}
