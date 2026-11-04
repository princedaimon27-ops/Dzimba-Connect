import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Modal from "./Modal";
import { useAuth } from "../context/AuthContext";
import { createViewingRequest } from "../services/viewingService";

const times = ["10:00 AM", "11:00 AM", "2:00 PM", "3:00 PM"];

const inputClass =
  "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-brand-light focus:outline-none focus:ring-2 focus:ring-brand-light/30";

function todayString() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function ViewingModal({ property, onClose }) {
  const { user } = useAuth();
  const location = useLocation();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!date) errs.date = "Please choose a date.";
    else if (date < todayString()) errs.date = "Please choose a date from today onwards.";
    if (!time) errs.time = "Please choose a time.";
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      await createViewingRequest({
        propertyId: property.id,
        userId: user.id,
        date,
        time,
        message,
      });
      setSent(true);
    } catch (err) {
      console.error("Viewing request failed:", err);
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <Modal title="Schedule a viewing" onClose={onClose}>
        <div className="py-4 text-center">
          <p className="text-sm text-muted">Sign in or create an account to request a viewing.</p>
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

  return (
    <Modal title="Schedule a viewing" onClose={onClose}>
      {sent ? (
        <div className="py-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <h3 className="mt-3 text-lg font-bold text-brand">Viewing Request Sent ✓</h3>
          <p className="mt-1 text-sm text-muted">The agent will confirm your viewing.</p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-light"
          >
            Close
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <p className="text-sm text-muted">{property.title}</p>

          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-ink">Select date</span>
            <input
              type="date"
              min={todayString()}
              className={inputClass}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            {errors.date && <span className="mt-1 block text-xs text-danger">{errors.date}</span>}
          </label>

          <div>
            <span className="mb-1 block text-sm font-semibold text-ink">Select time</span>
            <div className="grid grid-cols-2 gap-2">
              {times.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={time === t}
                  onClick={() => setTime(t)}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                    time === t
                      ? "border-brand bg-brand text-white"
                      : "border-line bg-white text-ink hover:border-brand-light"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            {errors.time && <span className="mt-1 block text-xs text-danger">{errors.time}</span>}
          </div>

          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-ink">Message (optional)</span>
            <textarea
              rows={3}
              className={inputClass}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>

          {formError && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">{formError}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-light disabled:opacity-60"
          >
            {submitting ? "Sending..." : "Request Viewing"}
          </button>
        </form>
      )}
    </Modal>
  );
}

export default ViewingModal;