import { SearchX } from "lucide-react";

function EmptyState({ onReset }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
      <SearchX className="mx-auto h-10 w-10 text-muted" />
      <h3 className="mt-3 text-lg font-bold text-brand">No properties found.</h3>
      <p className="mt-1 text-muted">Try changing your filters or search location.</p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-light"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

export default EmptyState;