import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, MessageSquare, CalendarDays, Building2, Plus, Search } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import useFavorites from "../../hooks/useFavorites";
import { getDashboardCounts } from "../../services/dashboardService";

function StatCard({ to, icon: Icon, label, value }) {
  return (
    <Link
      to={to}
      className="rounded-2xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-gold"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream">
        <Icon className="h-5 w-5 text-brand" />
      </span>
      <p className="mt-4 text-3xl font-extrabold text-brand">{value}</p>
      <p className="text-sm text-muted">{label}</p>
    </Link>
  );
}

function Overview() {
  const { user, profile } = useAuth();
  const { ids } = useFavorites();
  const [counts, setCounts] = useState(null);

  useEffect(() => {
    let active = true;
    getDashboardCounts(user.id)
      .then((c) => active && setCounts(c))
      .catch((err) => console.error("Could not load dashboard counts:", err));
    return () => {
      active = false;
    };
  }, [user.id]);

  const firstName = profile?.full_name ? profile.full_name.split(" ")[0] : user.email.split("@")[0];
  const value = (n) => (counts ? n : "–");

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Welcome back, {firstName}</h1>
      <p className="mt-1 text-muted">Here's what's happening on your account.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard to="/dashboard/saved" icon={Heart} label="Saved Properties" value={ids.length} />
        <StatCard to="/messages" icon={MessageSquare} label="Unread Messages" value={value(counts?.messages)} />
        <StatCard to="/dashboard/viewings" icon={CalendarDays} label="Viewing Requests" value={value(counts?.viewings)} />
        <StatCard to="/dashboard/listings" icon={Building2} label="My Listings" value={value(counts?.listings)} />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/properties"
          className="flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-light"
        >
          <Search className="h-4 w-4" /> Browse properties
        </Link>
        <Link
          to="/post-property"
          className="flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-extrabold text-brand transition hover:brightness-95"
        >
          <Plus className="h-4 w-4" /> Post a property
        </Link>
      </div>
    </div>
  );
}

export default Overview;