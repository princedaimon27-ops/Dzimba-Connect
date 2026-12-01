import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Users, UserCheck, ClipboardCheck, Flag } from "lucide-react";
import ErrorState from "../../components/ErrorState";
import { getAdminCounts } from "../../services/adminService";

function StatCard({ to, icon: Icon, label, value, highlight }) {
  return (
    <Link
      to={to}
      className={`rounded-2xl border bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-gold ${
        highlight ? "border-gold" : "border-line"
      }`}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream">
        <Icon className="h-5 w-5 text-brand" />
      </span>
      <p className="mt-4 text-3xl font-extrabold text-brand">{value ?? "–"}</p>
      <p className="text-sm text-muted">{label}</p>
    </Link>
  );
}

function AdminDashboard() {
  const [counts, setCounts] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getAdminCounts()
      .then((c) => {
        if (active) {
          setCounts(c);
          setFailed(false);
        }
      })
      .catch((err) => {
        console.error("Could not load admin counts:", err);
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  if (failed) return <ErrorState onRetry={() => setAttempt((a) => a + 1)} />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Dzimba Connect Admin</h1>
      <p className="mt-1 text-muted">Review listings, verify agents and manage the platform.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-5">
        <StatCard to="/admin/properties" icon={Building2} label="Properties" value={counts?.properties} />
        <StatCard to="/admin/users" icon={Users} label="Users" value={counts?.users} />
        <StatCard to="/admin/agents" icon={UserCheck} label="Agents" value={counts?.agents} />
        <StatCard
          to="/admin/listings"
          icon={ClipboardCheck}
          label="Pending Listings"
          value={counts?.pending}
          highlight={counts?.pending > 0}
        />
        <StatCard
          to="/admin/reports"
          icon={Flag}
          label="Open Reports"
          value={counts?.reports}
          highlight={counts?.reports > 0}
        />
      </div>

      <div className="mt-6 space-y-2 text-sm text-muted">
        {counts?.pending > 0 && (
          <p>
            {counts.pending} {counts.pending === 1 ? "listing is" : "listings are"} waiting for review.{" "}
            <Link to="/admin/listings" className="font-semibold text-brand-light hover:underline">Review now →</Link>
          </p>
        )}
        {counts?.reports > 0 && (
          <p>
            {counts.reports} {counts.reports === 1 ? "report needs" : "reports need"} attention.{" "}
            <Link to="/admin/reports" className="font-semibold text-brand-light hover:underline">Open reports →</Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
