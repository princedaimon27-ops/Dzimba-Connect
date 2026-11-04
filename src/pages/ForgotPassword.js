import { useState } from "react";
import { Link } from "react-router-dom";
import { MailCheck } from "lucide-react";
import AuthCard from "../components/AuthCard";
import TextField from "../components/TextField";
import { useAuth } from "../context/AuthContext";
import { isSupabaseConfigured } from "../lib/supabase";

function ForgotPassword() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    if (!isSupabaseConfigured) return;

    setSubmitting(true);
    const { error: err } = await sendPasswordReset(email.trim());
    setSubmitting(false);
    if (err) {
      setError("Something went wrong. Please try again.");
      return;
    }
    setSent(true); // Same message whether or not the email has an account.
  };

  if (sent) {
    return (
      <AuthCard title="Check your email">
        <div className="text-center">
          <MailCheck className="mx-auto h-12 w-12 text-success" />
          <p className="mt-3 text-sm text-muted">
            If an account exists for <strong className="text-ink">{email}</strong>, we've sent a link to reset your password.
          </p>
          <Link to="/login" className="mt-5 inline-block text-sm font-semibold text-brand-light hover:underline">
            Back to Sign In
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Forgot password?"
      subtitle="Enter your email and we'll send you a reset link."
      footer={<Link to="/login" className="font-semibold text-brand-light hover:underline">Back to Sign In</Link>}
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField id="email" label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-light disabled:opacity-60"
        >
          {submitting ? "Sending..." : "Send Reset Link"}
        </button>
      </form>
    </AuthCard>
  );
}

export default ForgotPassword;