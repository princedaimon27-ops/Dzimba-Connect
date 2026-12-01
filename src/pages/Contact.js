import { useState } from "react";
import { CheckCircle2, Mail, MapPin, MessageCircle } from "lucide-react";
import TextField from "../components/TextField";
import { useToast } from "../context/ToastContext";

function Contact() {
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Please enter a valid email address.";
    if (form.subject.trim().length < 3) errs.subject = "Please enter a subject.";
    if (form.message.trim().length < 10) errs.message = "Please write at least 10 characters.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSent(true);
    toast.show("Message received. Our team will respond shortly.");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-brand">Contact Us</h1>
      <p className="mt-2 text-muted">
        Have a question about listing, verifying your agent profile or using Dzimba Connect? Get in touch.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
          {sent ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
              <h2 className="mt-3 text-xl font-extrabold text-brand">Thank you for reaching out</h2>
              <p className="mt-2 text-sm text-muted">
                Your enquiry has been recorded. We aim to reply within one business day.
              </p>
              <button
                type="button"
                onClick={() => {
                  setForm({ name: "", email: "", subject: "", message: "" });
                  setSent(false);
                }}
                className="mt-6 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-light"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4">
              <TextField id="c-name" label="Your name" value={form.name} onChange={set("name")} error={errors.name} />
              <TextField id="c-email" label="Email" type="email" value={form.email} onChange={set("email")} error={errors.email} />
              <TextField id="c-subject" label="Subject" value={form.subject} onChange={set("subject")} error={errors.subject} />

              <div>
                <label htmlFor="c-message" className="mb-1 block text-sm font-semibold text-ink">
                  Message
                </label>
                <textarea
                  id="c-message"
                  rows={5}
                  value={form.message}
                  onChange={set("message")}
                  className={`w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 ${
                    errors.message
                      ? "border-danger focus:ring-danger/20"
                      : "border-line focus:border-brand-light focus:ring-brand-light/30"
                  }`}
                />
                {errors.message && <p role="alert" className="mt-1 text-xs text-danger">{errors.message}</p>}
              </div>

              <button
                type="submit"
                className="rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-light"
              >
                Send Message
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <h2 className="font-bold text-brand">Dzimba Connect Support</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-light" />
                Harare, Zimbabwe
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-light" />
                support@dzimbaconnect.co.zw
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-light" />
                Direct agent messaging available on every verified listing
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Contact;
