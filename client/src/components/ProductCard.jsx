import { Link } from "react-router";
import { money } from "../constants";
import { asset } from "../api";

export default function ProductCard({ product }) {
  return (
    <Link to={`/product/${product.id}`} className="product-card">
      <div className="product-image">
        <img src={asset(product.url)} alt={product.title.shortTitle} loading="lazy" />
      </div>
      <span className="tagline">{product.tagline}</span>
      <h3>{product.title.longTitle}</h3>
      <div className="price-row">
        <span className="price">{money(product.price.cost)}</span>
        <span className="mrp">{money(product.price.mrp)}</span>
        <span className="off">-{product.price.discount}</span>
      </div>
      <span className="deal">{product.discount}</span>
    </Link>
  );
}
