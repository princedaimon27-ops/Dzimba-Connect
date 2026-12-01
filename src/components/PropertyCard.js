import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, BedDouble, Bath, Car, MapPin, BadgeCheck, Home } from "lucide-react";

function PropertyCard({ property, saved, onToggleSave }) {
  const [imgFailed, setImgFailed] = useState(false);
  const p = property;
  const isStand = p.bedrooms === 0;
  const listingBadge =
    p.listingType === "sale"
      ? "For Sale"
      : p.listingType === "shortstay"
      ? "Short Stay"
      : "For Rent";

  return (
    <article className="group overflow-hidden rounded-2xl border border-line bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-brand-light">
        {imgFailed ? (
          <div className="flex h-full items-center justify-center">
            <Home className="h-12 w-12 text-white/50" />
          </div>
        ) : (
          <img
            src={p.image}
            alt={p.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        )}

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-lg bg-gold px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide text-brand">
            {listingBadge}
          </span>
          {p.type && (
            <span className="rounded-lg bg-brand/90 px-2.5 py-1 text-xs font-semibold text-white">
              {p.type}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(p.id)}
          aria-label={saved ? "Remove from saved" : "Save property"}
          aria-pressed={saved}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow transition hover:scale-105"
        >
          <Heart
            className={`h-5 w-5 ${saved ? "fill-danger text-danger" : "text-muted"}`}
          />
        </button>
      </div>

      <div className="p-4">
        <p className="text-2xl font-extrabold text-brand">
          ${p.price.toLocaleString()}
          {p.listingType === "rent" && (
            <span className="text-sm font-semibold text-muted"> /month</span>
          )}
          {p.listingType === "shortstay" && (
            <span className="text-sm font-semibold text-muted"> /night</span>
          )}
        </p>
        <h3 className="mt-1 line-clamp-1 font-bold text-ink">{p.title}</h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted">
          <MapPin className="h-4 w-4 shrink-0" />
          <span className="truncate">{p.suburb ? `${p.suburb}, ` : ""}{p.city}</span>
        </p>

        <div className="mt-3 flex items-center gap-4 border-t border-line pt-3 text-sm text-ink">
          {isStand ? (
            <span className="text-muted">{p.type}</span>
          ) : (
            <>
              <span className="flex items-center gap-1"><BedDouble className="h-4 w-4 text-brand-light" /> {p.bedrooms}</span>
              <span className="flex items-center gap-1"><Bath className="h-4 w-4 text-brand-light" /> {p.bathrooms}</span>
              <span className="flex items-center gap-1"><Car className="h-4 w-4 text-brand-light" /> {p.garages}</span>
            </>
          )}
          {p.verified && (
            <span className="ml-auto flex items-center gap-1 text-xs font-bold text-success">
              <BadgeCheck className="h-4 w-4" /> Verified
            </span>
          )}
        </div>

        <Link
          to={`/properties/${p.id}`}
          className="mt-4 block rounded-xl bg-brand py-2.5 text-center text-sm font-semibold text-white transition hover:bg-brand-light"
        >
          View Property
        </Link>
      </div>
    </article>
  );
}

export default PropertyCard;