import { useSelector } from "react-redux";
import { Link, useSearchParams } from "react-router";
import { selectProducts } from "../features/productsSlice";
import ProductCard from "../components/ProductCard";
import { FREE_SHIPPING_OVER, money } from "../constants";

export default function Home() {
  const { items, status, error } = useSelector(selectProducts);
  const [params] = useSearchParams();
  const category = params.get("category");
  const q = (params.get("q") || "").toLowerCase();

  const shown = items.filter(product => {
    if (category && product.category !== category) return false;
    if (!q) return true;
    return `${product.title.shortTitle} ${product.title.longTitle}`.toLowerCase().includes(q);
  });

  const filtered = Boolean(category || q);

  return (
    <>
      {!filtered && (
        <section className="hero">
          <div>
            <h1>Deals on everyday tech and home essentials</h1>
            <p>Free shipping on orders over {money(FREE_SHIPPING_OVER)}. Pay securely with Stripe.</p>
          </div>
        </section>
      )}

      <section className="products-section">
        <div className="section-head">
          <h2>{q ? `Results for “${params.get("q")}”` : category || "Today’s deals"}</h2>
          {filtered && <Link to="/">Clear filters</Link>}
        </div>

        {status === "loading" && <p className="status">Loading products…</p>}
        {status === "failed" && (
          <p className="status error">Couldn’t load products: {error}. Is the server running on port 8005?</p>
        )}
        {status === "ready" && shown.length === 0 && <p className="status">No products match your search.</p>}

        <div className="product-grid">
          {shown.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}
