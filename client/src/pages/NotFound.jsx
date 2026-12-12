import { Link } from "react-router";

export default function NotFound() {
  return (
    <div className="panel">
      <h1>Page not found</h1>
      <Link to="/">Go to the home page</Link>
    </div>
  );
}
