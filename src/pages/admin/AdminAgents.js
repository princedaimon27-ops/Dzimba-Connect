import { useEffect, useState } from "react";
import { BadgeCheck, Star } from "lucide-react";
import ListSkeleton from "../../components/ListSkeleton";
import ErrorState from "../../components/ErrorState";
import { useToast } from "../../context/ToastContext";
import { getAdminAgents, setAgentVerified } from "../../services/adminService";

function AdminAgents() {
  const toast = useToast();
  const [agents, setAgents] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    getAdminAgents()
      .then((data) => {
        if (!active) return;
        setAgents(data);
        setStatus("success");
      })
      .catch((err) => {
        console.error("Could not load agents:", err);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const toggle = async (agent) => {
    setBusyId(agent.id);
    try {
      await setAgentVerified(agent.id, !agent.is_verified);
      setAgents((list) =>
        list.map((a) => (a.id === agent.id ? { ...a, is_verified: !a.is_verified } : a))
      );
      toast.show(agent.is_verified ? "Verification removed." : "Agent marked as verified.");
    } catch (err) {
      console.error(err);
      toast.show("Something went wrong. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Agents</h1>
      <p className="mt-1 text-muted">
        Only mark an agent as verified once your team has actually checked their details.
      </p>

      <div className="mt-6">
        {status === "loading" && <ListSkeleton />}
        {status === "error" && <ErrorState onRetry={() => { setStatus("loading"); setAttempt((a) => a + 1); }} />}

        {status === "success" && agents.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center text-muted">
            No agents yet.
          </div>
        )}

        {status === "success" && agents.length > 0 && (
          <ul className="space-y-4">
            {agents.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white p-5 shadow-card">
                <div>
                  <h3 className="flex items-center gap-2 font-bold text-ink">
                    {a.name}
                    {a.is_verified && <BadgeCheck className="h-4 w-4 text-success" aria-label="Verified" />}
                  </h3>
                  <p className="text-sm text-muted">
                    {a.company || "No company"} · {a.city || "No city"}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-ink">
                    <Star className="h-4 w-4 fill-gold text-gold" /> {a.rating}
                    {!a.profile_id && <span className="ml-3 text-xs text-muted">Demo agent (no account linked)</span>}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === a.id}
                  onClick={() => toggle(a)}
                  className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand-light disabled:opacity-50"
                >
                  {a.is_verified ? "Remove verification" : "Verify agent"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default AdminAgents;