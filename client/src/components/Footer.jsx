import { STORE_NAME } from "../constants";

export default function Footer() {
  return (
    <footer className="footer">
      <button type="button" className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        Back to top
      </button>
      <div className="footer-body">
        <p>
          {STORE_NAME} is a portfolio project built with MongoDB, Express, React and Node.js. Payments run in Stripe
          test mode, so no real money moves.
        </p>
        <p className="small">© {new Date().getFullYear()} Aditya Sure</p>
      </div>
    </footer>
  );
}
