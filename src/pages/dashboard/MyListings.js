import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Plus, MapPin } from "lucide-react";
import ListSkeleton from "../../components/ListSkeleton";
import ErrorState from "../../components/ErrorState";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getMyListings, deleteListing, updateListingStatus } from "../../services/dashboardService";
import { formatPrice } from "../../lib/format";

const STATUSES = ["available", "pending", "sold", "rented", "expired"];

const approval = {
  approved: { label: "Live", tone: "success" },
  pending: { label: "Pending review", tone: "warn" },
  rejected: { label: "Rejected", tone: "danger" },
};

function MyListings() {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getMyListings(user.id)
      .then((data) => {
        if (!active) return;
        setItems(data);
        setStatus("success");
      })
      .catch((err) => {
        console.error("Could not load listings:", err);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [user.id, attempt]);

  const remove = async (listing) => {
    if (!window.confirm(`Delete "${listing.title}"? This can't be undone.`)) return;
    try {
      await deleteListing(listing.id, user.id);
      setItems((list) => list.filter((l) => l.id !== listing.id));
      toast.show("Listing deleted.");
    } catch (err) {
      console.error(err);
      toast.show("Something went wrong. Please try again.", "error");
    }
  };

  const changeStatus = async (listing, nextStatus) => {
    try {
      await updateListingStatus(listing.id, user.id, nextStatus);
      setItems((list) => list.map((l) => (l.id === listing.id ? { ...l, status: nextStatus } : l)));
      toast.show(`Listing status updated to ${nextStatus}.`);
    } catch (err) {
      console.error(err);
      toast.show("Could not update listing status.", "error");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">My Listings</h1>
          <p className="mt-1 text-muted">Properties you've posted on Dzimba Connect.</p>
        </div>
        <Link
          to="/post-property"
          className="flex items-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-sm font-extrabold text-brand transition hover:brightness-95"
        >
          <Plus className="h-4 w-4" /> Post Property
        </Link>
      </div>

      <div className="mt-6">
        {status === "loading" && <ListSkeleton />}
        {status === "error" && <ErrorState onRetry={() => { setStatus("loading"); setAttempt((a) => a + 1); }} />}

        {status === "success" && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <Building2 className="mx-auto h-10 w-10 text-muted" />
            <h3 className="mt-3 text-lg font-bold text-brand">You haven't posted any properties yet.</h3>
            <p className="mt-1 text-muted">List a house, stand or rental to reach home seekers.</p>
            <Link to="/post-property" className="mt-5 inline-block rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-light">
              Post your first property
            </Link>
          </div>
        )}

        {status === "success" && items.length > 0 && (
          <ul className="space-y-4">
            {items.map((l) => {
              const a = approval[l.approval_status] || approval.pending;
              return (
                <li key={l.id} className="rounded-2xl border border-line bg-white p-5 shadow-card">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-ink">{l.title}</h3>
                      <p className="mt-1 flex items-center gap-1 text-sm text-muted">
                        <MapPin className="h-4 w-4" /> {l.suburb ? `${l.suburb}, ` : ""}{l.city}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <StatusBadge tone={a.tone}>{a.label}</StatusBadge>
                      {l.status !== "available" && <StatusBadge>{l.status}</StatusBadge>}
                    </div>
                  </div>

                  <p className="mt-3 text-xl font-extrabold text-brand">
                    {formatPrice(l.price)}
                    {l.listing_type === "rent" && <span className="text-sm font-semibold text-muted"> /month</span>}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {l.approval_status === "approved" && (
                      <Link to={`/properties/${l.id}`} className="rounded-xl border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand hover:text-white">
                        View
                      </Link>
                    )}
                    <label className="flex items-center gap-2 text-xs font-semibold text-muted">
                      <span>Status:</span>
                      <select
                        value={l.status}
                        onChange={(e) => changeStatus(l, e.target.value)}
                        className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold capitalize text-ink focus:border-brand-light focus:outline-none"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      onClick={() => remove(l)}
                      className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:border-danger hover:text-danger"
                    >
                      Delete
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

export default MyListings;