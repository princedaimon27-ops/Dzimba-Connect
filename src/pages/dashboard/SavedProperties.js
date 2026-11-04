import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import PropertyCard from "../../components/PropertyCard";
import PropertyCardSkeleton from "../../components/PropertyCardSkeleton";
import ErrorState from "../../components/ErrorState";
import useFavorites from "../../hooks/useFavorites";
import { getPropertiesByIds } from "../../services/propertyService";

function SavedProperties() {
  const { ids, toggle } = useFavorites();
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [attempt, setAttempt] = useState(0);

  const idsKey = [...ids].sort((a, b) => a - b).join(",");

  useEffect(() => {
    let active = true;
    getPropertiesByIds(ids)
      .then((data) => {
        if (!active) return;
        setItems(data);
        setStatus("success");
      })
      .catch((err) => {
        console.error("Could not load saved properties:", err);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, attempt]);

  // Hide a property immediately when it is un-saved.
  const visible = items.filter((p) => ids.includes(p.id));

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Saved Properties</h1>
      <p className="mt-1 text-muted">Properties you've saved to come back to.</p>

      <div className="mt-6">
        {status === "loading" && (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => <PropertyCardSkeleton key={i} />)}
          </div>
        )}

        {status === "error" && <ErrorState onRetry={() => { setStatus("loading"); setAttempt((a) => a + 1); }} />}

        {status === "success" && visible.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <Heart className="mx-auto h-10 w-10 text-muted" />
            <h3 className="mt-3 text-lg font-bold text-brand">No saved properties yet.</h3>
            <p className="mt-1 text-muted">Tap the heart on any property to save it here.</p>
            <Link to="/properties" className="mt-5 inline-block rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-light">
              Browse properties
            </Link>
          </div>
        )}

        {status === "success" && visible.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((p) => (
              <PropertyCard key={p.id} property={p} saved onToggleSave={toggle} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SavedProperties;