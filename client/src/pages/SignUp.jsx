import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { api } from "../api";
import { useAccount } from "../context/AccountContext";

const EMPTY = { fname: "", email: "", mobile: "", password: "", cpassword: "" };

export default function SignUp() {
  const { login } = useAccount();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = event => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async event => {
    event.preventDefault();
    if (form.password !== form.cpassword) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api("/register", { method: "POST", body: form });
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <form className="auth-card" onSubmit={submit}>
        <h1>Create account</h1>
        <label>
          Your name
          <input name="fname" value={form.fname} onChange={update} required autoComplete="name" />
        </label>
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={update} required autoComplete="email" />
        </label>
        <label>
          Mobile number
          <input
            type="tel"
            name="mobile"
            value={form.mobile}
            onChange={update}
            required
            maxLength={10}
            pattern="[0-9]{10}"
            title="10 digits"
            autoComplete="tel-national"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={update}
            required
            minLength={6}
            autoComplete="new-password"
          />
          <span className="hint">At least 6 characters</span>
        </label>
        <label>
          Re-enter password
          <input
            type="password"
            name="cpassword"
            value={form.cpassword}
            onChange={update}
            required
            minLength={6}
            autoComplete="new-password"
          />
        </label>
        {error && <p className="status error">{error}</p>}
        <button type="submit" className="btn btn-yellow" disabled={busy}>
          {busy ? "Creating account…" : "Create account"}
        </button>
        <p className="small">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
