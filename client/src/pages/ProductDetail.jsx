import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { api, asset } from "../api";
import { useAccount } from "../context/AccountContext";
import { FREE_SHIPPING_OVER, money } from "../constants";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, addToCart } = useAccount();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setProduct(null);
    setError("");
    api(`/products/${id}`)
      .then(setProduct)
      .catch(err => setError(err.message));
  }, [id]);

  const add = async goToCart => {
    if (!user) {
      navigate("/login", { state: { from: `/product/${id}` } });
      return;
    }
    setBusy(true);
    try {
      await addToCart(id);
      if (goToCart) navigate("/cart");
      else setAdded(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (error && !product) {
    return (
      <div className="panel">
        <p className="status error">{error}</p>
        <Link to="/">Back to shopping</Link>
      </div>
    );
  }
  if (!product) return <p className="status">Loading…</p>;

  return (
    <div className="detail">
      <div className="detail-image">
        <img src={asset(product.detailsUrl)} alt={product.title.shortTitle} />
      </div>
      <div className="detail-info">
        <span className="tagline">{product.tagline}</span>
        <h1>{product.title.longTitle}</h1>
        <p className="category-label">{product.category}</p>
        <hr />
        <div className="price-row big">
          <span className="off">-{product.price.discount}</span>
          <span className="price">{money(product.price.cost)}</span>
        </div>
        <p className="mrp-line">
          List price: <span className="mrp">{money(product.price.mrp)}</span>
        </p>
        <p className="deal">{product.discount}</p>
        <h2>About this item</h2>
        <p>{product.description}</p>
      </div>
      <aside className="buy-box">
        <span className="price">{money(product.price.cost)}</span>
        <p className="small">
          {product.price.cost >= FREE_SHIPPING_OVER
            ? "FREE delivery on this item"
            : `FREE delivery on orders over ${money(FREE_SHIPPING_OVER)}`}
        </p>
        <p className="in-stock">In stock</p>
        <button type="button" className="btn btn-yellow" disabled={busy} onClick={() => add(false)}>
          Add to cart
        </button>
        <button type="button" className="btn btn-orange" disabled={busy} onClick={() => add(true)}>
          Buy now
        </button>
        {added && (
          <p className="added">
            Added to cart. <Link to="/cart">View cart</Link>
          </p>
        )}
        {error && <p className="status error">{error}</p>}
      </aside>
    </div>
  );
}
