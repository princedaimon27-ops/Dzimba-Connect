import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { StarInput } from "./StarRating";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { submitReview } from "../services/agentService";

// "Tariro Moyo" -> "Tariro M."
function displayName(fullName) {
  const parts = (fullName || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Dzimba Connect user";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

function ReviewForm({ agent, existing, onSaved }) {
  const { user, profile } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const [rating, setRating] = useState(existing?.rating || 0);
  const [comment, setComment] = useState(existing?.comment || "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <p className="rounded-xl bg-cream p-4 text-sm text-muted">
        <Link to="/login" state={{ from: location }} className="font-semibold text-brand-light hover:underline">
          Sign in
        </Link>{" "}
        to leave a review.
      </p>
    );
  }

  if (agent.profileId === user.id) {
    return <p className="rounded-xl bg-cream p-4 text-sm text-muted">You can't review your own profile.</p>;
  }

  const submit = async (e) => {
    e.preventDefault();
    if (rating < 1) {
      setError("Please choose a star rating.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await submitReview({
        agentId: agent.id,
        userId: user.id,
        reviewerName: displayName(profile?.full_name),
        rating,
        comment,
      });
      toast.show(existing ? "Review updated." : "Review saved.");
      await onSaved();
    } catch (err) {
      console.error("Review failed:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-3 rounded-2xl border border-line bg-white p-5">
      <h3 className="font-bold text-brand">{existing ? "Update your review" : "Write a review"}</h3>
      <StarInput value={rating} onChange={setRating} />
      <label className="block">
        <span className="sr-only">Your review</span>
        <textarea
          rows={3}
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience (optional)"
          className="w-full rounded-xl border border-line px-3 py-2.5 text-sm focus:border-brand-light focus:outline-none focus:ring-2 focus:ring-brand-light/30"
        />
      </label>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-light disabled:opacity-60"
      >
        {submitting ? "Saving..." : existing ? "Update review" : "Submit review"}
      </button>
    </form>
  );
}

export default ReviewForm;