import { Link } from "react-router-dom";
import { Home, Building2, Trees, Store, BedDouble } from "lucide-react";

const categories = [
  { label: "Houses", icon: Home, query: "type=House" },
  { label: "Apartments", icon: Building2, query: "type=Apartment" },
  { label: "Stands", icon: Trees, query: "type=Residential Stand" },
  { label: "Commercial", icon: Store, query: "category=commercial" },
  { label: "Short Stay", icon: BedDouble, query: "listing=shortstay" },
];

function CategoryCards() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {categories.map(({ label, icon: Icon, query }) => (
          <Link
            key={label}
            to={`/properties?${query}`}
            className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-white p-5 text-center shadow-card transition hover:-translate-y-0.5 hover:border-gold"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream">
              <Icon className="h-6 w-6 text-brand" />
            </span>
            <span className="text-sm font-bold text-ink">{label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default CategoryCards;