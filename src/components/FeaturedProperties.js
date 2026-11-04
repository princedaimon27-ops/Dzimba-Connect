import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PropertyCard from "./PropertyCard";
import PropertyCardSkeleton from "./PropertyCardSkeleton";
import useFavorites from "../hooks/useFavorites";
import { getFeaturedProperties } from "../services/propertyService";

function FeaturedProperties() {
  const { ids, toggle } = useFavorites();
  const [items, setItems] = useState(null); // null = loading

  useEffect(() => {
    let active = true;
    getFeaturedProperties(6).then((data) => {
      if (active) setItems(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-brand sm:text-3xl">
            Featured Properties
          </h2>
          <p className="mt-1 text-muted">
            Explore some of the latest properties available on Dzimba Connect.
          </p>
        </div>
        <Link to="/properties" className="text-sm font-bold text-brand-light hover:underline">
          View all properties →
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items === null
          ? Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)
          : items.map((p) => (
              <PropertyCard
                key={p.id}
                property={p}
                saved={ids.includes(p.id)}
                onToggleSave={toggle}
              />
            ))}
      </div>

      <p className="mt-6 text-xs text-muted">
        Listings shown are sample data for demonstration.
      </p>
    </section>
  );
}

export default FeaturedProperties;