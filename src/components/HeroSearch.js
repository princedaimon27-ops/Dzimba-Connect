import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { cities, propertyTypes } from "../data/properties";

const priceOptions = [
  { label: "Any price", value: "" },
  { label: "Up to $500", value: "500" },
  { label: "Up to $1,500", value: "1500" },
  { label: "Up to $50,000", value: "50000" },
  { label: "Up to $150,000", value: "150000" },
  { label: "Up to $300,000", value: "300000" },
];

const selectClass =
  "w-full rounded-xl border border-line bg-white px-3 py-3 text-sm text-ink focus:border-brand-light focus:outline-none focus:ring-2 focus:ring-brand-light/30";

function HeroSearch() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("buy");
  const [city, setCity] = useState("");
  const [type, setType] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("listing", mode);
    if (city) params.set("city", city);
    if (type) params.set("type", type);
    if (maxPrice) params.set("maxPrice", maxPrice);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-4xl rounded-2xl bg-white p-4 shadow-xl sm:p-5"
    >
      <div className="mb-4 inline-flex rounded-xl bg-cream p-1">
        {["buy", "rent"].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg px-6 py-2 text-sm font-bold capitalize transition ${
              mode === m ? "bg-brand text-white" : "text-muted hover:text-brand"
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        <label className="block">
          <span className="sr-only">Location</span>
          <select className={selectClass} value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">All locations</option>
            {cities.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>

        <label className="block">
          <span className="sr-only">Property type</span>
          <select className={selectClass} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Any property type</option>
            {propertyTypes.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>

        <label className="block">
          <span className="sr-only">Maximum price</span>
          <select className={selectClass} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}>
            {priceOptions.map((o) => <option key={o.label} value={o.value}>{o.label}</option>)}
          </select>
        </label>

        <button
          type="submit"
          className="flex items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-extrabold text-brand transition hover:brightness-95"
        >
          <Search className="h-4 w-4" /> Search
        </button>
      </div>

      <p className="mt-3 text-left text-xs text-muted">
        Example: Search properties in Harare, Borrowdale, or residential stands across Zimbabwe.
      </p>
    </form>
  );
}

export default HeroSearch;