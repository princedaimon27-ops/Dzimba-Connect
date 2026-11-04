import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import AgentCard from "../components/AgentCard";
import ErrorState from "../components/ErrorState";
import { getAgents } from "../services/agentService";

function AgentSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-line bg-white p-6">
      <div className="mx-auto h-20 w-20 rounded-full bg-line" />
      <div className="mx-auto mt-4 h-4 w-1/2 rounded bg-line" />
      <div className="mx-auto mt-2 h-3 w-1/3 rounded bg-line" />
      <div className="mt-6 h-9 rounded-xl bg-line" />
    </div>
  );
}

function Agents() {
  const [agents, setAgents] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  useEffect(() => {
    let active = true;
    getAgents()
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

  const cities = useMemo(
    () => [...new Set(agents.map((a) => a.city).filter(Boolean))].sort(),
    [agents]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return agents
      .filter(
        (a) =>
          (!q || a.name.toLowerCase().includes(q) || (a.company || "").toLowerCase().includes(q)) &&
          (!city || a.city === city) &&
          (!verifiedOnly || a.verified)
      )
      .sort(
        (a, b) =>
          Number(b.verified) - Number(a.verified) ||
          b.rating - a.rating ||
          a.name.localeCompare(b.name)
      );
  }, [agents, query, city, verifiedOnly]);

  const reset = () => {
    setQuery("");
    setCity("");
    setVerifiedOnly(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Agents</h1>
      <p className="mt-1 text-muted">Find an agent to help you buy, rent or sell.</p>

      <div className="mt-6 grid gap-3 rounded-2xl border border-line bg-white p-4 shadow-card sm:grid-cols-[1fr_200px_auto] sm:items-center">
        <label className="relative block">
          <span className="sr-only">Search agents</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or company"
            className="w-full rounded-xl border border-line py-2.5 pl-9 pr-3 text-sm focus:border-brand-light focus:outline-none focus:ring-2 focus:ring-brand-light/30"
          />
        </label>

        <label className="block">
          <span className="sr-only">City</span>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm focus:border-brand-light focus:outline-none focus:ring-2 focus:ring-brand-light/30"
          >
            <option value="">All cities</option>
            {cities.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="h-4 w-4 rounded border-line accent-brand"
          />
          Verified only
        </label>
      </div>

      <div className="mt-6">
        {status === "loading" && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <AgentSkeleton key={i} />)}
          </div>
        )}

        {status === "error" && <ErrorState onRetry={() => { setStatus("loading"); setAttempt((a) => a + 1); }} />}

        {status === "success" && visible.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <h3 className="text-lg font-bold text-brand">No agents found.</h3>
            <p className="mt-1 text-muted">Try changing your search or filters.</p>
            <button
              type="button"
              onClick={reset}
              className="mt-5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-light"
            >
              Clear filters
            </button>
          </div>
        )}

        {status === "success" && visible.length > 0 && (
          <>
            <p className="mb-4 text-sm text-muted" aria-live="polite">
              {visible.length} {visible.length === 1 ? "agent" : "agents"} found
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {visible.map((a) => <AgentCard key={a.id} agent={a} />)}
            </div>
          </>
        )}

        <p className="mt-6 text-xs text-muted">Agent profiles shown may be sample data for demonstration.</p>
      </div>
    </div>
  );
}

export default Agents;