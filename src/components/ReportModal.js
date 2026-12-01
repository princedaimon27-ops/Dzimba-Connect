import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Modal from "./Modal";
import { useAuth } from "../context/AuthContext";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

const REASONS = [
  "Misleading or inaccurate information",
  "Suspected scam or fake listing",
  "Already sold or rented",
  "Duplicate listing",
  "Inappropriate content",
];

function ReportModal({ property, onClose }) {
  const { user } = useAuth();
  const location = useLocation();
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  if (!user) {
    return (
      <Modal title="Report listing" onClose={onClose}>
        <div className="py-4 text-center">
          <p className="text-sm text-muted">Sign in to report a listing for review.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              to="/login"
              state={{ from: location }}
              className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-light"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="rounded-xl border border-brand px-5 py-2.5 text-sm font-semibold text-brand hover:bg-brand hover:text-white"
            >
              Create Account
            </Link>
          </div>
        </div>
      </Modal>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError("Reporting requires a live Supabase connection.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const { error: insertErr } = await supabase.from("reports").insert({
        property_id: property.id,
        reporter_id: user.id,
        reason,
        details: details.trim() || null,
        status: "open",
      });
      if (insertErr) throw insertErr;
      setSent(true);
    } catch (err) {
      console.error("Could not submit report:", err);
      setError("Could not submit report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title="Report listing" onClose={onClose}>
      {sent ? (
        <div className="py-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <h3 className="mt-3 text-lg font-bold text-brand">Report submitted</h3>
          <p className="mt-1 text-sm text-muted">Thank you. Our admin team will review this listing.</p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-light"
          >
            Close
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <p className="text-sm text-muted">{property.title}</p>

          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-ink">Reason</span>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-brand-light focus:outline-none focus:ring-2 focus:ring-brand-light/30"
            >
              {REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-ink">Additional details (optional)</span>
            <textarea
              rows={3}
              maxLength={1000}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Share any details that help our team review this listing..."
              className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-brand-light focus:outline-none focus:ring-2 focus:ring-brand-light/30"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-danger px-4 py-3 text-sm font-semibold text-white transition hover:brightness-95 disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit Report"}
          </button>
        </form>
      )}
    </Modal>
  );
}

export default ReportModal;
