import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Flag, X } from "lucide-react";
import ListSkeleton from "../../components/ListSkeleton";
import ErrorState from "../../components/ErrorState";
import StatusBadge from "../../components/StatusBadge";
import { useToast } from "../../context/ToastContext";
import { getAdminReports, updateReportStatus } from "../../services/adminService";

const statusTone = { open: "warn", resolved: "success", dismissed: "default" };

function AdminReports() {
  const toast = useToast();
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    getAdminReports()
      .then((data) => {
        if (!active) return;
        setReports(data);
        setStatus("success");
      })
      .catch((err) => {
        console.error("Could not load reports:", err);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const setReport = async (id, nextStatus) => {
    setBusyId(id);
    try {
      await updateReportStatus(id, nextStatus);
      setReports((list) => list.map((r) => (r.id === id ? { ...r, status: nextStatus } : r)));
      toast.show(`Report marked as ${nextStatus}.`);
    } catch (err) {
      console.error(err);
      toast.show("Could not update report status.", "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Reported Listings</h1>
      <p className="mt-1 text-muted">Review user-submitted listing reports and take action.</p>

      <div className="mt-6">
        {status === "loading" && <ListSkeleton />}
        {status === "error" && <ErrorState onRetry={() => { setStatus("loading"); setAttempt((a) => a + 1); }} />}

        {status === "success" && reports.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <Flag className="mx-auto h-10 w-10 text-muted" />
            <h3 className="mt-3 text-lg font-bold text-brand">No reported listings</h3>
            <p className="mt-1 text-muted">Reports submitted from property detail pages will appear here.</p>
          </div>
        )}

        {status === "success" && reports.length > 0 && (
          <ul className="space-y-4">
            {reports.map((r) => (
              <li key={r.id} className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    {r.properties ? (
                      <Link to={`/properties/${r.properties.id}`} className="font-bold text-brand hover:underline">
                        {r.properties.title}
                      </Link>
                    ) : (
                      <span className="font-bold text-muted">Listing #{r.property_id}</span>
                    )}
                    {r.properties && (
                      <p className="text-xs text-muted">
                        {r.properties.suburb ? `${r.properties.suburb}, ` : ""}{r.properties.city}
                      </p>
                    )}
                  </div>
                  <StatusBadge tone={statusTone[r.status] || "default"}>{r.status}</StatusBadge>
                </div>

                <p className="mt-3 text-sm font-semibold text-ink">{r.reason}</p>
                {r.details && <p className="mt-1 text-sm text-muted">{r.details}</p>}
                <p className="mt-2 text-xs text-muted">
                  Reported on {new Date(r.created_at).toLocaleDateString("en-GB")}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {r.status !== "resolved" && (
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => setReport(r.id, "resolved")}
                      className="flex items-center gap-1.5 rounded-xl bg-success px-3 py-2 text-sm font-semibold text-white hover:brightness-95 disabled:opacity-50"
                    >
                      <Check className="h-4 w-4" /> Mark Resolved
                    </button>
                  )}
                  {r.status !== "dismissed" && (
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => setReport(r.id, "dismissed")}
                      className="flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-semibold text-muted hover:border-brand-light hover:text-brand disabled:opacity-50"
                    >
                      <X className="h-4 w-4" /> Dismiss
                    </button>
                  )}
                  <Link
                    to="/admin/properties"
                    className="rounded-xl border border-line px-3 py-2 text-sm font-semibold text-brand hover:border-brand-light"
                  >
                    Manage Properties
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default AdminReports;
