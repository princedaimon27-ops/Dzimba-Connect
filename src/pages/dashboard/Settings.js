import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TextField from "../../components/TextField";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

function Settings() {
  const { updatePassword, signOut } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.password.length < 8) errs.password = "Password must be at least 8 characters.";
    if (form.confirm !== form.password) errs.confirm = "Passwords do not match.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    const { error } = await updatePassword(form.password);
    setSaving(false);
    if (error) {
      toast.show(error.message, "error");
      return;
    }
    setForm({ password: "", confirm: "" });
    toast.show("Password updated.");
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Settings</h1>

      <form onSubmit={submit} noValidate className="mt-6 max-w-lg space-y-4 rounded-2xl border border-line bg-white p-6 shadow-card">
        <h2 className="text-lg font-bold text-brand">Change password</h2>
        <TextField id="password" label="New password" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} error={errors.password} />
        <TextField id="confirm" label="Confirm new password" type="password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} />
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-light disabled:opacity-60"
        >
          {saving ? "Saving..." : "Update password"}
        </button>
      </form>

      <div className="mt-6 max-w-lg rounded-2xl border border-line bg-white p-6 shadow-card">
        <h2 className="text-lg font-bold text-brand">Sign out</h2>
        <p className="mt-1 text-sm text-muted">Sign out of Dzimba Connect on this device.</p>
        <button
          type="button"
          onClick={handleSignOut}
          className="mt-4 rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-muted transition hover:text-danger"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}

export default Settings;