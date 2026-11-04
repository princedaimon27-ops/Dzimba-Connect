import { Star } from "lucide-react";

export function StarDisplay({ value, size = "h-4 w-4" }) {
  const rounded = Math.round(value);
  return (
    <span className="inline-flex" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${size} ${n <= rounded ? "fill-gold text-gold" : "text-line"}`} />
      ))}
    </span>
  );
}

export function StarInput({ value, onChange }) {
  return (
    <div className="flex gap-1" role="group" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          aria-pressed={value === n}
          className="rounded p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
        >
          <Star className={`h-8 w-8 transition ${n <= value ? "fill-gold text-gold" : "text-line hover:text-gold"}`} />
        </button>
      ))}
    </div>
  );
}