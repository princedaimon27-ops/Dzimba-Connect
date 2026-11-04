import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { MailCheck } from "lucide-react";
import AuthCard from "../components/AuthCard";
import TextField from "../components/TextField";
import { useAuth } from "../context/AuthContext";
import { isSupabaseConfigured } from "../lib/supabase";

const roles = [
  { value: "seeker", label: "Looking for property" },
  { value: "owner", label: "Property owner" },
  { value: "agent", label: "Agent" },
  { value: "developer", label: "Developer" },
];

function Register() {
  const { user, signUp } = useAuth();
  const [form, setForm] = useState({
    fullName: "", email: "", phone: "", password: "", confirm: "", role: "seeker",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (form.fullName.trim().length < 2) errs.fullName = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Please enter a valid email address.";
    if (form.phone.replace(/\D/g, "").length < 9) errs.phone = "Please enter a valid phone number.";
    if (form.password.length < 8) errs.password = "Password must be at least 8 characters.";
    if (form.confirm !== form.password) errs.confirm = "Passwords do not match.";
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length || !isSupabaseConfigured) return;

    setSubmitting(true);
    const { data, error } = await signUp({
      email: form.email.trim(),
      password: form.password,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      role: form.role,
    });
    setSubmitting(false);

    if (error) {
      setFormError(
        /already registered/i.test(error.message)
          ? "An account with this email already exists."
          : error.message
      );
      return;
    }
    // Supabase hides duplicate emails by returning a user with no identities.
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      setFormError("An account with this email already exists.");
      return;
    }
    if (!data.session) setNeedsConfirm(true);
    // If a session came back, the auth listener signs us in and we redirect above.
  };

  if (needsConfirm) {
    return (
      <AuthCard title="Check your email">
        <div className="text-center">
          <MailCheck className="mx-auto h-12 w-12 text-success" />
          <p className="mt-3 text-sm text-muted">
            We sent a confirmation link to <strong className="text-ink">{form.email}</strong>.
            Open it to activate your account, then sign in.
          </p>
          <Link to="/login" className="mt-5 inline-block rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-light">
            Go to Sign In
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join Dzimba Connect to save properties, message agents and list your own."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-light hover:underline">Sign in</Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField id="fullName" label="Full name" autoComplete="name" value={form.fullName} onChange={set("fullName")} error={errors.fullName} />
        <TextField id="email" label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} />
        <TextField id="phone" label="Phone number" type="tel" autoComplete="tel" placeholder="+263 77 123 4567" value={form.phone} onChange={set("phone")} error={errors.phone} />
        <TextField id="password" label="Password" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} error={errors.password} />
        <TextField id="confirm" label="Confirm password" type="password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} />

        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">I am:</legend>
          <div className="grid grid-cols-2 gap-2">
            {roles.map((r) => (
              <label
                key={r.value}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition ${
                  form.role === r.value ? "border-brand bg-brand/5 font-semibold text-brand" : "border-line text-ink hover:border-brand-light"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r.value}
                  checked={form.role === r.value}
                  onChange={set("role")}
                  className="accent-brand"
                />
                {r.label}
              </label>
            ))}
          </div>
        </fieldset>

        {formError && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">{formError}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-light disabled:opacity-60"
        >
          {submitting ? "Creating account..." : "Create Account"}
        </button>
      </form>
    </AuthCard>
  );
}

export default Register;