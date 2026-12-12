import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAccount } from "../context/AccountContext";

export default function SignIn() {
  const { login } = useAccount();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = event => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(form.email, form.password);
      navigate(location.state?.from || "/");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <form className="auth-card" onSubmit={submit}>
        <h1>Sign in</h1>
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={update} required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={update}
            required
            autoComplete="current-password"
          />
        </label>
        {error && <p className="status error">{error}</p>}
        <button type="submit" className="btn btn-yellow" disabled={busy}>
          {busy ? "Signing in…" : "Continue"}
        </button>
      </form>
      <div className="divider">New here?</div>
      <Link to="/register" className="btn btn-light auth-alt">
        Create your account
      </Link>
    </div>
  );
}
