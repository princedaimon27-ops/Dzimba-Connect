import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Modal from "./Modal";
import { useAuth } from "../context/AuthContext";
import { sendMessage } from "../services/messageService";

const inputClass =
  "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-brand-light focus:outline-none focus:ring-2 focus:ring-brand-light/30";

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}

function ContactModal({ property, agent, recipientId, onClose }) {
  const { user, profile } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({
    name: profile?.full_name || "",
    email: user?.email || "",
    phone: profile?.phone || "",
    message: `I'm interested in ${property.title}.`,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const firstName = agent?.profileId ? agent.name.split(" ")[0] : null;
  const title = firstName ? `Contact ${firstName}` : "Contact the owner";

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Please enter a valid email address.";
    if (!form.message.trim()) errs.message = "Please write a message.";
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length) return;

    const contactLine = `\n\nContact: ${form.name.trim()} · ${form.email.trim()}${
      form.phone.trim() ? ` · ${form.phone.trim()}` : ""
    }`;

    setSubmitting(true);
    try {
      await sendMessage({
        senderId: user.id,
        recipientId,
        propertyId: property.id,
        body: form.message.trim() + contactLine,
      });
      setSent(true);
    } catch (err) {
      console.error("Enquiry failed:", err);
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Signed out
  if (!user) {
    return (
      <Modal title={title} onClose={onClose}>
        <div className="py-4 text-center">
          <p className="text-sm text-muted">Sign in or create an account to send an enquiry.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/login" state={{ from: location }} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-light">
              Sign In
            </Link>
            <Link to="/register" className="rounded-xl border border-brand px-5 py-2.5 text-sm font-semibold text-brand hover:bg-brand hover:text-white">
              Create Account
            </Link>
          </div>
        </div>
      </Modal>
    );
  }

  // Nobody with an account to receive the message
  if (!recipientId) {
    return (
      <Modal title={title} onClose={onClose}>
        <p className="py-4 text-center text-sm text-muted">
          The contact for this listing isn't on Dzimba Connect yet, so messages can't be delivered. Please check back
          later.
        </p>
      </Modal>
    );
  }

  if (recipientId === user.id) {
    return (
      <Modal title={title} onClose={onClose}>
        <p className="py-4 text-center text-sm text-muted">This is your own listing, so you can't message yourself.</p>
      </Modal>
    );
  }

  return (
    <Modal title={title} onClose={onClose}>
      {sent ? (
        <div className="py-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <h3 className="mt-3 text-lg font-bold text-brand">Enquiry sent</h3>
          <p className="mt-1 text-sm text-muted">You'll see their reply in your messages.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/messages" className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-light">
              Open messages
            </Link>
            <button type="button" onClick={onClose} className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-muted hover:text-brand">
              Close
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <Field label="Your name" error={errors.name}>
            <input className={inputClass} value={form.name} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label="Email" error={errors.email}>
            <input type="email" className={inputClass} value={form.email} onChange={(e) => set("email", e.target.value)} />
          </Field>
          <Field label="Phone (optional)">
            <input type="tel" className={inputClass} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </Field>
          <Field label="Message" error={errors.message}>
            <textarea rows={4} className={inputClass} value={form.message} onChange={(e) => set("message", e.target.value)} />
          </Field>

          {formError && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">{formError}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-light disabled:opacity-60"
          >
            {submitting ? "Sending..." : "Send Enquiry"}
          </button>
        </form>
      )}
    </Modal>
  );
}

export default ContactModal;