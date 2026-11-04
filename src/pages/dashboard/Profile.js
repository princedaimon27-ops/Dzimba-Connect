import { useEffect, useState } from "react";
import TextField from "../../components/TextField";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { updateProfile } from "../../services/dashboardService";

const roleLabels = {
  seeker: "Property seeker",
  owner: "Property owner",
  agent: "Agent",
  developer: "Developer",
};

function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ fullName: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) setForm({ fullName: profile.full_name || "", phone: profile.phone || "" });
  }, [profile]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.fullName.trim().length < 2) errs.fullName = "Please enter your full name.";
    if (form.phone.replace(/\D/g, "").length < 9) errs.phone = "Please enter a valid phone number.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await updateProfile(user.id, { fullName: form.fullName.trim(), phone: form.phone.trim() });
      await refreshProfile();
      toast.show("Profile updated.");
    } catch (err) {
      console.error(err);
      toast.show("Something went wrong. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Profile</h1>
      <p className="mt-1 text-muted">Keep your details up to date so agents can reach you.</p>

      <form onSubmit={submit} noValidate className="mt-6 max-w-lg space-y-4 rounded-2xl border border-line bg-white p-6 shadow-card">
        <TextField id="fullName" label="Full name" autoComplete="name" value={form.fullName} onChange={set("fullName")} error={errors.fullName} />
        <TextField id="email" label="Email" type="email" value={user.email} disabled readOnly />
        <TextField id="phone" label="Phone number" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors.phone} />

        <div>
          <span className="mb-1 block text-sm font-semibold text-ink">Account type</span>
          <p className="text-sm text-muted">{roleLabels[profile?.role] || "—"}</p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-light disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
}

export default Profile;