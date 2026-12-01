import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import TextField from "../components/TextField";
import { useAuth } from "../context/AuthContext";
import { isSupabaseConfigured } from "../lib/supabase";

function friendlyError(message) {
  if (/invalid login/i.test(message)) return "Incorrect email or password.";
  if (/not confirmed/i.test(message)) return "Please confirm your email first. Check your inbox.";
  return "Something went wrong. Please try again.";
}

function Login() {
  const { user, signIn } = useAuth();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";

  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(localStorage.getItem("dzimba_remember_email"));
    } catch {
      return false;
    }
  });
  const [form, setForm] = useState(() => {
    let remembered = "";
    try {
      remembered = localStorage.getItem("dzimba_remember_email") || "";
    } catch {}
    return { email: remembered, password: "" };
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Please enter a valid email address.";
    if (!form.password) errs.password = "Please enter your password.";
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length || !isSupabaseConfigured) return;

    try {
      if (rememberMe) localStorage.setItem("dzimba_remember_email", form.email.trim());
      else localStorage.removeItem("dzimba_remember_email");
    } catch {}

    setSubmitting(true);
    const { error } = await signIn(form);
    setSubmitting(false);
    if (error) setFormError(friendlyError(error.message));
    // On success the auth listener updates "user" and we redirect above.
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to your Dzimba Connect account."
      footer={
        <>
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-brand-light hover:underline">Create one</Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField id="email" label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} />
        <TextField id="password" label="Password" type="password" autoComplete="current-password" value={form.password} onChange={set("password")} error={errors.password} />

        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-line accent-brand"
          />
          Remember me
        </label>

        {formError && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">{formError}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-light disabled:opacity-60"
        >
          {submitting ? "Signing in..." : "Sign In"}
        </button>

        <p className="text-center text-sm">
          <Link to="/forgot-password" className="font-semibold text-brand-light hover:underline">Forgot password?</Link>
        </p>
      </form>
    </AuthCard>
  );
}

export default Login;