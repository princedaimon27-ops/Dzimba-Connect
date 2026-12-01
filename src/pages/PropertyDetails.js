import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  MapPin, BedDouble, Bath, Car, Ruler, BadgeCheck, Heart, Phone,
  MessageCircle, MessageSquare, Mail, CalendarDays, ArrowLeft, Droplets,
  Sun, Trees, ShieldCheck, Waves, Utensils, CheckCircle2, Star, Flag,
} from "lucide-react";
import PropertyGallery from "../components/PropertyGallery";
import PropertyCard from "../components/PropertyCard";
import ContactModal from "../components/ContactModal";
import ViewingModal from "../components/ViewingModal";
import ReportModal from "../components/ReportModal";
import ErrorState from "../components/ErrorState";
import useFavorites from "../hooks/useFavorites";
import { useAuth } from "../context/AuthContext";
import { getPropertyById, getAgentById, getSimilarProperties } from "../services/propertyService";

const featureIcons = {
  Borehole: Droplets,
  Solar: Sun,
  Parking: Car,
  Garden: Trees,
  Security: ShieldCheck,
  "Swimming pool": Waves,
  "Fitted kitchen": Utensils,
};

function mapEmbedUrl(lat, lng) {
  // A wide area around the suburb, with no pin, so no exact address is shown.
  const w = lng - 0.012, e = lng + 0.012, s = lat - 0.008, n = lat + 0.008;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${w},${s},${e},${n}&layer=mapnik`;
}

function DetailsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 h-5 w-40 rounded bg-line" />
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="aspect-[16/10] rounded-2xl bg-line" />
          <div className="h-6 w-1/3 rounded bg-line" />
          <div className="h-24 rounded bg-line" />
        </div>
        <div className="h-80 rounded-2xl bg-line" />
      </div>
    </div>
  );
}

function PropertyDetails() {
  const { id } = useParams();
  const { ids, toggle } = useFavorites();
  const { user } = useAuth();

  const [property, setProperty] = useState(null);
  const [agent, setAgent] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | notfound | error
  const [attempt, setAttempt] = useState(0);
  const [modal, setModal] = useState(null); // "contact" | "viewing" | null

  useEffect(() => {
    let active = true;
    window.scrollTo(0, 0);
    setStatus("loading");

    (async () => {
      try {
        const p = await getPropertyById(id);
        if (!active) return;
        if (!p) {
          setStatus("notfound");
          return;
        }
        const [a, sim] = await Promise.all([getAgentById(p.agentId), getSimilarProperties(p)]);
        if (!active) return;
        setProperty(p);
        setAgent(a);
        setSimilar(sim);
        setStatus("success");
      } catch (err) {
        console.error("Failed to load property:", err);
        if (active) setStatus("error");
      }
    })();

    return () => {
      active = false;
    };
  }, [id, attempt]);

  if (status === "loading") return <DetailsSkeleton />;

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
        <h1 className="text-2xl font-extrabold text-brand">Property not found</h1>
        <p className="mt-2 text-muted">This listing may have been removed or is no longer available.</p>
        <Link to="/properties" className="mt-6 inline-block rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-light">
          Browse properties
        </Link>
      </div>
    );
  }

  const p = property;
  const saved = ids.includes(p.id);
  const isLand = p.bedrooms === 0 && p.bathrooms === 0;
  const images = p.images?.length ? p.images : p.image ? [p.image] : [];
  const features = p.features || [];
  const hasCoords = typeof p.latitude === "number" && typeof p.longitude === "number";
  const waNumber = agent?.whatsapp ? agent.whatsapp.replace(/\D/g, "") : "";
  const notAvailable = p.status && p.status !== "available";

  const recipientId = agent?.profileId || p.ownerId || null;
  const recipientName = agent?.profileId ? agent.name : "Property owner";
  const sendMessageClass =
    "flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink hover:border-brand-light";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/properties" className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-light hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to properties
      </Link>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* LEFT COLUMN */}
        <div className="space-y-10 lg:col-span-2">
          <PropertyGallery key={p.id} images={images} title={p.title} />

          <section>
            <h2 className="text-xl font-extrabold text-brand">About this property</h2>
            <p className="mt-3 leading-relaxed text-ink">
              {p.description ||
                `${p.title} in ${p.suburb ? p.suburb + ", " : ""}${p.city}. Contact the agent for more details.`}
            </p>
          </section>

          {features.length > 0 && (
            <section>
              <h2 className="text-xl font-extrabold text-brand">Features</h2>
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {features.map((f) => {
                  const Icon = featureIcons[f] || CheckCircle2;
                  return (
                    <li key={f} className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-3 text-sm font-semibold text-ink">
                      <Icon className="h-5 w-5 shrink-0 text-brand-light" /> {f}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section>
            <h2 className="text-xl font-extrabold text-brand">Location</h2>
            <p className="mt-2 flex items-center gap-1 text-muted">
              <MapPin className="h-4 w-4" /> {p.suburb ? `${p.suburb}, ` : ""}{p.city}
            </p>
            {hasCoords ? (
              <iframe
                title={`Map showing the general area of ${p.suburb || p.city}`}
                src={mapEmbedUrl(p.latitude, p.longitude)}
                loading="lazy"
                className="mt-4 h-72 w-full rounded-2xl border border-line"
              />
            ) : (
              <div className="mt-4 flex h-40 items-center justify-center rounded-2xl border border-dashed border-line bg-white text-sm text-muted">
                Map not available for this listing.
              </div>
            )}
            <p className="mt-2 text-xs text-muted">
              Approximate area only. The exact address is shared by the owner or agent.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-extrabold text-brand">Listed by</h2>
            {agent ? (
              <div className="mt-4 rounded-2xl border border-line bg-white p-5 shadow-card">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-light text-xl font-extrabold text-white">
                    {agent.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <h3 className="font-bold text-ink">{agent.name}</h3>
                    {agent.company && <p className="text-sm text-muted">{agent.company}</p>}
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-sm">
                      {agent.verified && (
                        <span className="flex items-center gap-1 font-bold text-success">
                          <BadgeCheck className="h-4 w-4" /> Verified Agent
                        </span>
                      )}
                      <span className="flex items-center gap-1 font-semibold text-ink">
                        <Star className="h-4 w-4 fill-gold text-gold" /> {agent.rating}
                      </span>
                      <span className="text-muted">{agent.listings} listings</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link to={`/agents/${agent.id}`} className="rounded-xl border border-brand px-4 py-2.5 text-sm font-semibold text-brand hover:bg-brand hover:text-white">
                    View Profile
                  </Link>
                  {agent.phone && (
                    <a href={`tel:${agent.phone}`} className="flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink hover:border-brand-light">
                      <Phone className="h-4 w-4" /> Call Agent
                    </a>
                  )}
                  {waNumber && (
                    <a
                      href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi, I'm interested in "${p.title}" on Dzimba Connect.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink hover:border-brand-light"
                    >
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  )}
                  {recipientId && user && recipientId !== user.id ? (
                    <Link
                      to="/messages"
                      state={{ compose: { recipientId, propertyId: p.id, propertyTitle: p.title, name: recipientName } }}
                      className={sendMessageClass}
                    >
                      <MessageSquare className="h-4 w-4" /> Send Message
                    </Link>
                  ) : (
                    <button type="button" onClick={() => setModal("contact")} className={sendMessageClass}>
                      <MessageSquare className="h-4 w-4" /> Send Message
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <p className="mt-3 text-muted">Listed by the property owner. Use Contact to send an enquiry.</p>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-gold px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide text-brand">
                {p.listingType === "sale" ? "For Sale" : p.listingType === "rent" ? "For Rent" : "Short Stay"}
              </span>
              {p.verified && (
                <span className="flex items-center gap-1 rounded-lg bg-success/10 px-2.5 py-1 text-xs font-bold text-success">
                  <BadgeCheck className="h-4 w-4" /> Verified
                </span>
              )}
              {notAvailable && (
                <span className="rounded-lg bg-muted/15 px-2.5 py-1 text-xs font-bold capitalize text-muted">
                  {p.status}
                </span>
              )}
            </div>

            <p className="mt-4 text-4xl font-extrabold text-brand">
              ${p.price.toLocaleString()}
              {p.listingType === "rent" && <span className="text-base font-semibold text-muted"> /month</span>}
              {p.listingType === "shortstay" && <span className="text-base font-semibold text-muted"> /night</span>}
            </p>
            <h1 className="mt-2 text-xl font-bold text-ink">{p.title}</h1>
            <p className="mt-1 flex items-center gap-1 text-muted">
              <MapPin className="h-4 w-4" /> {p.suburb ? `${p.suburb}, ` : ""}{p.city}
            </p>

            <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-5 text-sm">
              <div className="flex items-center gap-2"><dt className="sr-only">Type</dt><dd className="font-semibold text-ink">{p.type}</dd></div>
              {!isLand && (
                <>
                  <div className="flex items-center gap-2"><BedDouble className="h-4 w-4 text-brand-light" /><dd>{p.bedrooms} Bedrooms</dd></div>
                  <div className="flex items-center gap-2"><Bath className="h-4 w-4 text-brand-light" /><dd>{p.bathrooms} Bathrooms</dd></div>
                  <div className="flex items-center gap-2"><Car className="h-4 w-4 text-brand-light" /><dd>{p.garages} Garages</dd></div>
                </>
              )}
              {p.sizeSqm && (
                <div className="flex items-center gap-2"><Ruler className="h-4 w-4 text-brand-light" /><dd>{Number(p.sizeSqm).toLocaleString()} m²</dd></div>
              )}
            </dl>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => setModal("contact")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-light"
              >
                <Mail className="h-4 w-4" /> Contact Agent
              </button>
              <button
                type="button"
                onClick={() => setModal("viewing")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold px-4 py-3 text-sm font-extrabold text-brand transition hover:brightness-95"
              >
                <CalendarDays className="h-4 w-4" /> Schedule Viewing
              </button>
              <button
                type="button"
                onClick={() => toggle(p.id)}
                aria-pressed={saved}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-line px-4 py-3 text-sm font-semibold text-ink transition hover:border-brand-light"
              >
                <Heart className={`h-4 w-4 ${saved ? "fill-danger text-danger" : "text-muted"}`} />
                {saved ? "Saved" : "Save Property"}
              </button>
            </div>

            {p.verified && (
              <p className="mt-5 text-xs text-muted">
                Verified listings have been reviewed by the Dzimba Connect team or submitted with required verification information.
              </p>
            )}

            <button
              type="button"
              onClick={() => setModal("report")}
              className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-danger"
            >
              <Flag className="h-3.5 w-3.5" /> Report this listing
            </button>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold text-brand">Similar properties</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <PropertyCard key={s.id} property={s} saved={ids.includes(s.id)} onToggleSave={toggle} />
            ))}
          </div>
        </section>
      )}

      {modal === "contact" && (
        <ContactModal property={p} agent={agent} recipientId={recipientId} onClose={() => setModal(null)} />
      )}
      {modal === "viewing" && <ViewingModal property={p} onClose={() => setModal(null)} />}
      {modal === "report" && <ReportModal property={p} onClose={() => setModal(null)} />}
    </div>
  );
}

export default PropertyDetails;