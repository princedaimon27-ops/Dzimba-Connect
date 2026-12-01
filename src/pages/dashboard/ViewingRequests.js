import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Check } from "lucide-react";
import ListSkeleton from "../../components/ListSkeleton";
import ErrorState from "../../components/ErrorState";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  getMyViewingRequests,
  getIncomingViewingRequests,
  cancelViewingRequest,
  updateViewingStatusAsOwner,
} from "../../services/dashboardService";
import { formatDate } from "../../lib/format";

const tone = { pending: "warn", confirmed: "success", cancelled: "danger" };

function ViewingRequests() {
  const { user } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState("mine"); // mine | incoming
  const [mine, setMine] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([getMyViewingRequests(user.id), getIncomingViewingRequests(user.id)])
      .then(([myData, incData]) => {
        if (!active) return;
        setMine(myData);
        setIncoming(incData);
        setStatus("success");
      })
      .catch((err) => {
        console.error("Could not load viewing requests:", err);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [user.id, attempt]);

  const cancel = async (id) => {
    if (!window.confirm("Cancel this viewing request?")) return;
    try {
      await cancelViewingRequest(id, user.id);
      setMine((list) => list.map((r) => (r.id === id ? { ...r, status: "cancelled" } : r)));
      toast.show("Viewing request cancelled.");
    } catch (err) {
      console.error(err);
      toast.show("Something went wrong. Please try again.", "error");
    }
  };

  const updateIncoming = async (id, nextStatus) => {
    try {
      await updateViewingStatusAsOwner(id, nextStatus);
      setIncoming((list) => list.map((r) => (r.id === id ? { ...r, status: nextStatus } : r)));
      toast.show(nextStatus === "confirmed" ? "Viewing confirmed." : "Viewing cancelled.");
    } catch (err) {
      console.error(err);
      toast.show("Something went wrong. Please try again.", "error");
    }
  };

  const items = tab === "mine" ? mine : incoming;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Viewing Requests</h1>
      <p className="mt-1 text-muted">
        Manage viewings you've requested and viewing requests for properties you list.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("mine")}
          aria-pressed={tab === "mine"}
          className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
            tab === "mine" ? "border-brand bg-brand text-white" : "border-line bg-white text-muted hover:border-brand-light"
          }`}
        >
          My Requests ({mine.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("incoming")}
          aria-pressed={tab === "incoming"}
          className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
            tab === "incoming" ? "border-brand bg-brand text-white" : "border-line bg-white text-muted hover:border-brand-light"
          }`}
        >
          Incoming on My Listings ({incoming.length})
        </button>
      </div>

      <div className="mt-6">
        {status === "loading" && <ListSkeleton />}
        {status === "error" && <ErrorState onRetry={() => { setStatus("loading"); setAttempt((a) => a + 1); }} />}

        {status === "success" && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <CalendarDays className="mx-auto h-10 w-10 text-muted" />
            <h3 className="mt-3 text-lg font-bold text-brand">
              {tab === "mine" ? "No viewing requests yet." : "No incoming viewing requests yet."}
            </h3>
            <p className="mt-1 text-muted">
              {tab === "mine"
                ? "Open a property and choose Schedule Viewing to request one."
                : "Requests from buyers and tenants for your properties will appear here."}
            </p>
            {tab === "mine" && (
              <Link to="/properties" className="mt-5 inline-block rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-light">
                Browse properties
              </Link>
            )}
          </div>
        )}

        {status === "success" && items.length > 0 && (
          <ul className="space-y-4">
            {items.map((r) => (
              <li key={r.id} className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    {r.property ? (
                      <>
                        <Link to={`/properties/${r.property.id}`} className="font-bold text-brand hover:underline">
                          {r.property.title}
                        </Link>
                        <p className="text-sm text-muted">
                          {r.property.suburb ? `${r.property.suburb}, ` : ""}{r.property.city}
                        </p>
                      </>
                    ) : (
                      <span className="font-bold text-muted">Property no longer available</span>
                    )}
                  </div>
                  <StatusBadge tone={tone[r.status]}>{r.status}</StatusBadge>
                </div>

                <p className="mt-3 flex items-center gap-2 text-sm text-ink">
                  <CalendarDays className="h-4 w-4 text-brand-light" />
                  {formatDate(r.date)} at {r.time}
                </p>
                {r.message && <p className="mt-2 text-sm text-muted">"{r.message}"</p>}

                {tab === "mine" && r.status !== "cancelled" && (
                  <button
                    type="button"
                    onClick={() => cancel(r.id)}
                    className="mt-4 rounded-xl border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:border-danger hover:text-danger"
                  >
                    Cancel request
                  </button>
                )}

                {tab === "incoming" && r.status === "pending" && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => updateIncoming(r.id, "confirmed")}
                      className="flex items-center gap-1.5 rounded-xl bg-success px-4 py-2 text-sm font-semibold text-white transition hover:brightness-95"
                    >
                      <Check className="h-4 w-4" /> Confirm viewing
                    </button>
                    <button
                      type="button"
                      onClick={() => updateIncoming(r.id, "cancelled")}
                      className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:border-danger hover:text-danger"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default ViewingRequests;
