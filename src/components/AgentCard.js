import { Link } from "react-router-dom";
import { BadgeCheck, Star, MapPin } from "lucide-react";

function AgentCard({ agent }) {
  const initials = agent.name.split(" ").map((n) => n[0]).join("");

  return (
    <div className="rounded-2xl border border-line bg-white p-6 text-center shadow-card">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-light text-2xl font-extrabold text-white">
        {initials}
      </div>
      <h3 className="mt-4 font-bold text-ink">{agent.name}</h3>
      <p className="text-sm text-muted">{agent.company}</p>
      {agent.verified && (
        <p className="mt-2 flex items-center justify-center gap-1 text-xs font-bold text-success">
          <BadgeCheck className="h-4 w-4" /> Verified Agent
        </p>
      )}
      <p className="mt-2 flex items-center justify-center gap-1 text-sm text-muted">
        <MapPin className="h-4 w-4" /> {agent.city}
      </p>
      <p className="mt-2 flex items-center justify-center gap-3 text-sm">
        <span className="flex items-center gap-1 font-semibold text-ink">
          <Star className="h-4 w-4 fill-gold text-gold" /> {agent.rating}
        </span>
        <span className="text-muted">{agent.listings} listings</span>
      </p>
      <Link
        to={`/agents/${agent.id}`}
        className="mt-4 block rounded-xl border border-brand py-2 text-sm font-semibold text-brand transition hover:bg-brand hover:text-white"
      >
        View Profile
      </Link>
    </div>
  );
}

export default AgentCard;