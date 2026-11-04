import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const roleLabels = {
  seeker: "Property seeker",
  owner: "Property owner",
  agent: "Agent",
  developer: "Developer",
};

function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const name = profile?.full_name || user.email;

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-extrabold text-brand">Welcome back, {name.split(" ")[0]}</h1>
      <div className="mt-6 rounded-2xl border border-line bg-white p-6 shadow-card">
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-muted">Name</dt><dd className="font-semibold text-ink">{profile?.full_name || "—"}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">Email</dt><dd className="font-semibold text-ink">{user.email}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">Phone</dt><dd className="font-semibold text-ink">{profile?.phone || "—"}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">Account type</dt><dd className="font-semibold text-ink">{roleLabels[profile?.role] || "—"}</dd></div>
        </dl>
        <button
          type="button"
          onClick={handleSignOut}
          className="mt-6 rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-muted transition hover:text-brand"
        >
          Sign out
        </button>
      </div>
      <p className="mt-4 text-sm text-muted">The full dashboard (saved properties, messages, viewings and listings) is coming in a later step.</p>
    </section>
  );
}

export default Dashboard;