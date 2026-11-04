import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import TextField from "../components/TextField";
import { useAuth } from "../context/AuthContext";

function ResetPassword() {
  const { user, loading, updatePassword } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <div className="py-24 text-center text-muted">Loading...</div>;
  }

  // The reset link signs the person in. No session means the link is invalid or expired.
  if (!user) {
    return (
      <AuthCard title="Link expired">
        <p className="text-sm text-muted">This reset link is invalid or has expired.</p>
        <Link to="/forgot-password" className="mt-5 inline-block rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-light">
          Request a new link
        </Link>
      </AuthCard>
    );
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.password.length < 8) errs.password = "Password must be at least 8 characters.";
    if (form.confirm !== form.password) errs.confirm = "Passwords do not match.";
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    const { error } = await updatePassword(form.password);
    setSubmitting(false);
    if (error) {
      setFormError(error.message);
      return;
    }
    navigate("/dashboard", { replace: true });
  };

  return (
    <AuthCard title="Choose a new password">
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField id="password" label="New password" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} error={errors.password} />
        <TextField id="confirm" label="Confirm new password" type="password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} />
        {formError && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">{formError}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-light disabled:opacity-60"
        >
          {submitting ? "Saving..." : "Update Password"}
        </button>
      </form>
    </AuthCard>
  );
}

export default ResetPassword;