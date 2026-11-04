import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, BadgeCheck, Mail, MapPin, MessageCircle, MessageSquare, Phone } from "lucide-react";
import PropertyCard from "../components/PropertyCard";
import ReviewForm from "../components/ReviewForm";
import ErrorState from "../components/ErrorState";
import { StarDisplay } from "../components/StarRating";
import useFavorites from "../hooks/useFavorites";
import { useAuth } from "../context/AuthContext";
import { getAgentById } from "../services/propertyService";
import { getAgentListings, getAgentReviews } from "../services/agentService";

const actionClass =
  "flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink hover:border-brand-light";

function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse px-4 py-8 sm:px-6">
      <div className="mb-6 h-5 w-32 rounded bg-line" />
      <div className="h-48 rounded-2xl bg-line" />
      <div className="mt-8 h-6 w-1/4 rounded bg-line" />
      <div className="mt-4 h-24 rounded bg-line" />
    </div>
  );
}

function AgentProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const { ids, toggle } = useFavorites();

  const [agent, setAgent] = useState(null);
  const [listings, setListings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | notfound | error
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    window.scrollTo(0, 0);
    setStatus("loading");

    Promise.all([getAgentById(id), getAgentListings(id), getAgentReviews(id)])
      .then(([a, l, r]) => {
        if (!active) return;
        if (!a) {
          setStatus("notfound");
          return;
        }
        setAgent(a);
        setListings(l);
        setReviews(r);
        setStatus("success");
      })
      .catch((err) => {
        console.error("Could not load agent profile:", err);
        if (active) setStatus("error");
      });

    return () => {
      active = false;
    };
  }, [id, attempt]);

  // Reload the agent and reviews after someone saves a review.
  const refresh = useCallback(async () => {
    try {
      const [a, r] = await Promise.all([getAgentById(id), getAgentReviews(id)]);
      if (a) setAgent(a);
      setReviews(r);
    } catch (err) {
      console.error("Could not refresh reviews:", err);
    }
  }, [id]);

  if (status === "loading") return <ProfileSkeleton />;

  if (status === "error") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState onRetry={() => setAttempt((a) => a + 1)} />
      </div>
    );
  }

  if (status === "notfound") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold text-brand">Agent not found</h1>
        <p className="mt-2 text-muted">This agent profile may have been removed.</p>
        <Link to="/agents" className="mt-6 inline-block rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-light">
          Browse agents
        </Link>
      </div>
    );
  }

  const initials = agent.name.split(" ").map((n) => n[0]).join("");
  const waNumber = agent.whatsapp ? agent.whatsapp.replace(/\D/g, "") : "";
  const mine = user && reviews.find((r) => r.user_id === user.id);
  const canMessage = Boolean(agent.profileId) && (!user || agent.profileId !== user.id);
  const hasReviews = reviews.length > 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link to="/agents" className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-light hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to agents
      </Link>

      <section className="rounded-2xl border border-line bg-white p-6 shadow-card">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-brand-light text-3xl font-extrabold text-white">
            {initials}
          </div>

          <div className="min-w-0">
            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-extrabold text-brand">
              {agent.name}
              {agent.verified && (
                <span className="flex items-center gap-1 text-sm font-bold text-success">
                  <BadgeCheck className="h-5 w-5" /> Verified Agent
                </span>
              )}
            </h1>
            {agent.company && <p className="text-muted">{agent.company}</p>}
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              {agent.city && (
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {agent.city}</span>
              )}
              <span>{agent.listings} {agent.listings === 1 ? "listing" : "listings"}</span>
              {hasReviews ? (
                <span className="flex items-center gap-2 font-semibold text-ink">
                  <StarDisplay value={agent.rating} /> {agent.rating} ({reviews.length})
                </span>
              ) : (
                <span>No reviews yet</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {canMessage &&
            (user ? (
              <Link
                to="/messages"
                state={{ compose: { recipientId: agent.profileId, propertyId: null, propertyTitle: null, name: agent.name } }}
                className="flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-light"
              >
                <MessageSquare className="h-4 w-4" /> Send Message
              </Link>
            ) : (
              <Link
                to="/login"
                state={{ from: location }}
                className="flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-light"
              >
                <MessageSquare className="h-4 w-4" /> Sign in to message
              </Link>
            ))}
          {agent.phone && (
            <a href={`tel:${agent.phone}`} className={actionClass}>
              <Phone className="h-4 w-4" /> Call Agent
            </a>
          )}
          {waNumber && (
            <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className={actionClass}>
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          )}
          {agent.email && (
            <a href={`mailto:${agent.email}`} className={actionClass}>
              <Mail className="h-4 w-4" /> Email
            </a>
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-brand">About</h2>
        <p className="mt-3 leading-relaxed text-ink">
          {agent.bio || `${agent.name} lists properties on Dzimba Connect. Send a message to find out more.`}
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-brand">Listings</h2>
        {listings.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-line bg-white px-6 py-10 text-center text-muted">
            This agent has no available listings right now.
          </p>
        ) : (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((p) => (
              <PropertyCard key={p.id} property={p} saved={ids.includes(p.id)} onToggleSave={toggle} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-brand">Reviews</h2>

        <div className="mt-4">
          <ReviewForm key={mine ? mine.id : "new"} agent={agent} existing={mine || null} onSaved={refresh} />
        </div>

        {hasReviews ? (
          <ul className="mt-6 space-y-4">
            {reviews.map((r) => (
              <li key={r.id} className="rounded-2xl border border-line bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-ink">{r.reviewer_name || "Dzimba Connect user"}</span>
                  <span className="text-xs text-muted">{new Date(r.created_at).toLocaleDateString("en-GB")}</span>
                </div>
                <div className="mt-1">
                  <StarDisplay value={r.rating} />
                </div>
                {r.comment && <p className="mt-2 text-sm text-ink">{r.comment}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-sm text-muted">No reviews yet. Be the first to share your experience.</p>
        )}
      </section>
    </div>
  );
}

export default AgentProfile;