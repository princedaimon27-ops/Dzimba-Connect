import { useEffect, useState } from "react";
import ErrorState from "../../components/ErrorState";
import ListSkeleton from "../../components/ListSkeleton";
import { getAdminAnalytics } from "../../services/adminService";

function BreakdownCard({ title, rows, labels = {} }) {
  const max = rows.reduce((m, [, count]) => Math.max(m, count), 1);

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <h2 className="font-bold text-brand">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted">No data yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map(([key, count]) => (
            <li key={key}>
              <div className="flex justify-between text-sm">
                <span className="font-semibold capitalize text-ink">{labels[key] || key}</span>
                <span className="font-bold text-brand">{count}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-cream">
                <div
                  className="h-2 rounded-full bg-brand-light"
                  style={{ width: `${Math.round((count / max) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getAdminAnalytics()
      .then((res) => {
        if (!active) return;
        setData(res);
        setStatus("success");
      })
      .catch((err) => {
        console.error("Could not load analytics:", err);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Analytics</h1>
      <p className="mt-1 text-muted">Live breakdown of listings and accounts stored in Supabase.</p>

      <div className="mt-6">
        {status === "loading" && <ListSkeleton />}
        {status === "error" && <ErrorState onRetry={() => { setStatus("loading"); setAttempt((a) => a + 1); }} />}

        {status === "success" && data && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <p className="text-sm text-muted">Total Listings</p>
                <p className="mt-1 text-3xl font-extrabold text-brand">{data.totalProperties}</p>
              </div>
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <p className="text-sm text-muted">Verified Listings</p>
                <p className="mt-1 text-3xl font-extrabold text-success">{data.verifiedProperties}</p>
              </div>
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <p className="text-sm text-muted">Registered Accounts</p>
                <p className="mt-1 text-3xl font-extrabold text-brand">{data.totalUsers}</p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <BreakdownCard title="Listings by City" rows={data.byCity} />
              <BreakdownCard
                title="Listings by Category"
                rows={data.byListingType}
                labels={{ sale: "For Sale", rent: "For Rent", shortstay: "Short Stay" }}
              />
              <BreakdownCard title="Approval Status" rows={data.byApproval} />
              <BreakdownCard
                title="Accounts by Role"
                rows={data.byUserRole}
                labels={{ seeker: "Property seekers", owner: "Property owners", agent: "Agents", developer: "Developers" }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminAnalytics;
