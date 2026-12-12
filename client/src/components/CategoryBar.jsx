import { Link, useSearchParams } from "react-router";
import { CATEGORIES } from "../constants";

export default function CategoryBar() {
  const [params] = useSearchParams();
  const active = params.get("category") || "All";

  return (
    <nav className="category-bar" aria-label="Categories">
      {CATEGORIES.map(category => (
        <Link
          key={category}
          to={category === "All" ? "/" : `/?category=${encodeURIComponent(category)}`}
          className={category === active ? "active" : undefined}
        >
          {category}
        </Link>
      ))}
    </nav>
  );
}
