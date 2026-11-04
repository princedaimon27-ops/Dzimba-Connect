import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import FilterSidebar from "../components/FilterSidebar";
import PropertyCard from "../components/PropertyCard";
import PropertyCardSkeleton from "../components/PropertyCardSkeleton";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import useFavorites from "../hooks/useFavorites";
import { searchProperties } from "../services/propertyService";
import { readFilters, toSearchParams } from "../lib/filters";

function Properties() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryKey = searchParams.toString();
  const filters = useMemo(() => readFilters(new URLSearchParams(queryKey)), [queryKey]);

  const { ids, toggle } = useFavorites();
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [attempt, setAttempt] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    let active = true;
    setStatus("loading");
    searchProperties(filters)
      .then((data) => {
        if (!active) return;
        setItems(data);
        setStatus("success");
      })
      .catch((err) => {
        console.error("Property search failed:", err);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [filters, attempt]);

  const apply = (next) => {
    setSearchParams(toSearchParams(next));
    setShowFilters(false);
  };
  const reset = () => {
    setSearchParams({});
    setShowFilters(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">Properties</h1>
          <p className="mt-1 text-muted" aria-live="polite">
            {status === "success"
              ? `${items.length} ${items.length === 1 ? "property" : "properties"} found`
              : status === "loading"
              ? "Searching..."
              : ""}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-brand lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>

          <label className="flex items-center gap-2 text-sm text-muted">
            <span className="hidden sm:inline">Sort:</span>
            <select
              value={filters.sort}
              onChange={(e) => apply({ ...filters, sort: e.target.value })}
              className="rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-brand-light focus:outline-none focus:ring-2 focus:ring-brand-light/30"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <aside className={`${showFilters ? "block" : "hidden"} lg:sticky lg:top-24 lg:block lg:self-start`}>
          <FilterSidebar filters={filters} onApply={apply} onReset={reset} />
        </aside>

        <section>
          {status === "loading" && (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)}
            </div>
          )}

          {status === "error" && <ErrorState onRetry={() => setAttempt((a) => a + 1)} />}

          {status === "success" && items.length === 0 && <EmptyState onReset={reset} />}

          {status === "success" && items.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((p) => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  saved={ids.includes(p.id)}
                  onToggleSave={toggle}
                />
              ))}
            </div>
          )}

          <p className="mt-6 text-xs text-muted">Listings shown are sample data for demonstration.</p>
        </section>
      </div>
    </div>
  );
}

export default Properties;