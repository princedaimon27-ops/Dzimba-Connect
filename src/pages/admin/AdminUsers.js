import { useEffect, useState } from "react";
import ListSkeleton from "../../components/ListSkeleton";
import ErrorState from "../../components/ErrorState";
import StatusBadge from "../../components/StatusBadge";
import { getAdminUsers } from "../../services/adminService";

const roleLabels = {
  seeker: "Property seeker",
  owner: "Property owner",
  agent: "Agent",
  developer: "Developer",
};

const roleTabs = [
  ["all", "All"],
  ["seeker", "Seekers"],
  ["owner", "Owners"],
  ["agent", "Agents"],
  ["developer", "Developers"],
];

function AdminUsers({ title = "Users", initialRole = "all" }) {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState(initialRole);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setRoleFilter(initialRole);
  }, [initialRole]);

  useEffect(() => {
    let active = true;
    getAdminUsers()
      .then((data) => {
        if (!active) return;
        setUsers(data);
        setStatus("success");
      })
      .catch((err) => {
        console.error("Could not load users:", err);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const visible = roleFilter === "all" ? users : users.filter((u) => u.role === roleFilter);

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">{title}</h1>
      <p className="mt-1 text-muted">Everyone who has created an account on Dzimba Connect.</p>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter accounts by role">
        {roleTabs.map(([value, label]) => {
          const count = value === "all" ? users.length : users.filter((u) => u.role === value).length;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setRoleFilter(value)}
              aria-pressed={roleFilter === value}
              className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
                roleFilter === value
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-white text-muted hover:border-brand-light"
              }`}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {status === "loading" && <ListSkeleton />}
        {status === "error" && <ErrorState onRetry={() => { setStatus("loading"); setAttempt((a) => a + 1); }} />}

        {status === "success" && visible.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center text-muted">
            No accounts match this category yet.
          </div>
        )}

        {status === "success" && visible.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-card">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line bg-cream text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((u) => (
                  <tr key={u.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-semibold text-ink">
                      {u.full_name || "—"} {u.is_admin && <StatusBadge tone="warn">admin</StatusBadge>}
                    </td>
                    <td className="px-4 py-3 text-muted">{u.email || "—"}</td>
                    <td className="px-4 py-3 text-muted">{u.phone || "—"}</td>
                    <td className="px-4 py-3 text-muted">{roleLabels[u.role] || u.role}</td>
                    <td className="px-4 py-3 text-muted">{new Date(u.created_at).toLocaleDateString("en-GB")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminUsers;
