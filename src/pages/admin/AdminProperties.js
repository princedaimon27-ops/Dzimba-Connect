import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Star, Check, X, Trash2, Home } from "lucide-react";
import ListSkeleton from "../../components/ListSkeleton";
import ErrorState from "../../components/ErrorState";
import StatusBadge from "../../components/StatusBadge";
import { useToast } from "../../context/ToastContext";
import { getAdminProperties, updateProperty, deletePropertyAsAdmin } from "../../services/adminService";
import { formatPrice } from "../../lib/format";

const FILTERS = [
  ["all", "All"],
  ["pending", "Pending"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
];
const STATUSES = ["available", "pending", "sold", "rented", "expired"];
const approvalTone = { approved: "success", pending: "warn", rejected: "danger" };
const listingLabel = { sale: "For Sale", rent: "For Rent", shortstay: "Short Stay" };

const smallButton =
  "flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition disabled:opacity-50";

function AdminProperties({ title = "Properties", initialFilter = "all" }) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [filter, setFilter] = useState(initialFilter);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    getAdminProperties()
      .then((data) => {
        if (!active) return;
        setItems(data);
        setStatus("success");
      })
      .catch((err) => {
        console.error("Could not load properties:", err);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const counts = useMemo(() => {
    const c = { all: items.length, pending: 0, approved: 0, rejected: 0 };
    items.forEach((p) => {
      c[p.approval_status] = (c[p.approval_status] || 0) + 1;
    });
    return c;
  }, [items]);

  const visible = filter === "all" ? items : items.filter((p) => p.approval_status === filter);

  const change = async (item, changes, message) => {
    setBusyId(item.id);
    try {
      await updateProperty(item.id, changes);
      setItems((list) => list.map((p) => (p.id === item.id ? { ...p, ...changes } : p)));
      toast.show(message);
    } catch (err) {
      console.error(err);
      toast.show("Something went wrong. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete "${item.title}" and its photos? This can't be undone.`)) return;
    setBusyId(item.id);
    try {
      await deletePropertyAsAdmin(item.id);
      setItems((list) => list.filter((p) => p.id !== item.id));
      toast.show("Listing deleted.");
    } catch (err) {
      console.error(err);
      toast.show("Something went wrong. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">{title}</h1>
      <p className="mt-1 text-muted">
        Only mark a listing as verified once your team has actually reviewed it.
      </p>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter listings">
        {FILTERS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
              filter === value ? "border-brand bg-brand text-white" : "border-line bg-white text-muted hover:border-brand-light"
            }`}
          >
            {label} ({counts[value] || 0})
          </button>
        ))}
      </div>

      <div className="mt-6">
        {status === "loading" && <ListSkeleton />}
        {status === "error" && <ErrorState onRetry={() => { setStatus("loading"); setAttempt((a) => a + 1); }} />}

        {status === "success" && visible.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <h3 className="text-lg font-bold text-brand">No listings here.</h3>
            <p className="mt-1 text-muted">Nothing matches this filter right now.</p>
          </div>
        )}

        {status === "success" && visible.length > 0 && (
          <ul className="space-y-4">
            {visible.map((p) => {
              const photo = [...(p.property_images || [])].sort((a, b) => a.position - b.position)[0];
              const busy = busyId === p.id;
              const ownerName = p.owner?.full_name || p.owner?.email || "Demo listing (no owner)";

              return (
                <li key={p.id} className="rounded-2xl border border-line bg-white p-4 shadow-card">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl bg-brand-light sm:w-44">
                      {photo ? (
                        <img src={photo.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Home className="h-8 w-8 text-white/50" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge tone={approvalTone[p.approval_status]}>{p.approval_status}</StatusBadge>
                        {p.status !== "available" && <StatusBadge>{p.status}</StatusBadge>}
                        {p.is_verified && (
                          <span className="flex items-center gap-1 text-xs font-bold text-success">
                            <BadgeCheck className="h-4 w-4" /> Verified
                          </span>
                        )}
                        {p.is_featured && (
                          <span className="flex items-center gap-1 text-xs font-bold text-brand">
                            <Star className="h-4 w-4 fill-gold text-gold" /> Featured
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2 font-bold text-ink">
                        <Link to={`/properties/${p.id}`} className="hover:underline">{p.title}</Link>
                      </h3>
                      <p className="text-sm text-muted">
                        {p.property_type} · {listingLabel[p.listing_type]} · {p.suburb ? `${p.suburb}, ` : ""}{p.city}
                      </p>
                      <p className="mt-1 text-lg font-extrabold text-brand">
                        {formatPrice(p.price)}
                        {p.listing_type === "rent" && <span className="text-sm font-semibold text-muted"> /month</span>}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        Submitted by {ownerName} · {new Date(p.created_at).toLocaleDateString("en-GB")}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                    {p.approval_status !== "approved" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => change(p, { approval_status: "approved" }, "Listing approved.")}
                        className={`${smallButton} border-success bg-success text-white hover:brightness-95`}
                      >
                        <Check className="h-4 w-4" /> Approve
                      </button>
                    )}
                    {p.approval_status !== "rejected" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => change(p, { approval_status: "rejected" }, "Listing rejected.")}
                        className={`${smallButton} border-line text-muted hover:border-danger hover:text-danger`}
                      >
                        <X className="h-4 w-4" /> Reject
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        change(
                          p,
                          { is_verified: !p.is_verified },
                          p.is_verified ? "Verification removed." : "Listing marked as verified."
                        )
                      }
                      className={`${smallButton} border-line text-ink hover:border-brand-light`}
                    >
                      <BadgeCheck className="h-4 w-4" /> {p.is_verified ? "Unverify" : "Verify"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        change(
                          p,
                          { is_featured: !p.is_featured },
                          p.is_featured ? "Removed from featured." : "Listing featured."
                        )
                      }
                      className={`${smallButton} border-line text-ink hover:border-brand-light`}
                    >
                      <Star className="h-4 w-4" /> {p.is_featured ? "Unfeature" : "Feature"}
                    </button>

                    <label className="flex items-center gap-2 text-sm text-muted">
                      <span className="sr-only">Property status</span>
                      <select
                        value={p.status}
                        disabled={busy}
                        onChange={(e) => change(p, { status: e.target.value }, `Status set to ${e.target.value}.`)}
                        className="rounded-xl border border-line bg-white px-3 py-2 text-sm capitalize text-ink focus:border-brand-light focus:outline-none"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </label>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => remove(p)}
                      className={`${smallButton} ml-auto border-line text-muted hover:border-danger hover:text-danger`}
                    >
                      <Trash2 className="h-4 w-4" /> Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default AdminProperties;