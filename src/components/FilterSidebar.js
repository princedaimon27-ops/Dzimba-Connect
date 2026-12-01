import { useEffect, useState } from "react";
import { cities, harareSuburbs, propertyTypeGroups, amenityOptions } from "../data/properties";

const field =
  "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-brand-light focus:outline-none focus:ring-2 focus:ring-brand-light/30";
const labelClass = "mb-2 block text-sm font-bold text-brand";

function Segmented({ value, onChange, options }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
            value === o.value
              ? "border-brand bg-brand text-white"
              : "border-line bg-white text-muted hover:border-brand-light"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const listingOptions = [
  { value: "", label: "Any" },
  { value: "buy", label: "Buy" },
  { value: "rent", label: "Rent" },
  { value: "shortstay", label: "Short stay" },
];

const countOptions = [
  { value: "", label: "Any" },
  { value: "1", label: "1+" },
  { value: "2", label: "2+" },
  { value: "3", label: "3+" },
  { value: "4", label: "4+" },
  { value: "5", label: "5+" },
];

function FilterSidebar({ filters, onApply, onReset }) {
  const [draft, setDraft] = useState(filters);

  useEffect(() => {
    setDraft(filters);
  }, [filters]);

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const typeValue = draft.type || (draft.category ? `category:${draft.category}` : "");
  const handleType = (v) =>
    v.startsWith("category:")
      ? set({ type: "", category: v.split(":")[1] })
      : set({ type: v, category: "" });

  const toggleAmenity = (a) =>
    set({
      amenities: draft.amenities.includes(a)
        ? draft.amenities.filter((x) => x !== a)
        : [...draft.amenities, a],
    });

  const priceError =
    draft.minPrice && draft.maxPrice && Number(draft.minPrice) > Number(draft.maxPrice);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!priceError) onApply(draft);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-line bg-white p-5 shadow-card">
      <div>
        <span className={labelClass}>Listing type</span>
        <Segmented value={draft.listing} onChange={(v) => set({ listing: v })} options={listingOptions} />
      </div>

      <div>
        <label htmlFor="f-type" className={labelClass}>Property type</label>
        <select id="f-type" className={field} value={typeValue} onChange={(e) => handleType(e.target.value)}>
          <option value="">Any type</option>
          <optgroup label="Categories">
            <option value="category:stands">All stands</option>
            <option value="category:commercial">All commercial</option>
          </optgroup>
          {propertyTypeGroups.map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.types.map((t) => <option key={t} value={t}>{t}</option>)}
            </optgroup>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="f-city" className={labelClass}>City</label>
        <select
          id="f-city"
          className={field}
          value={draft.city}
          onChange={(e) => set({ city: e.target.value, suburb: "" })}
        >
          <option value="">All cities</option>
          {cities.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="f-suburb" className={labelClass}>Suburb / Area</label>
        {!draft.city || draft.city === "Harare" ? (
          <select
            id="f-suburb"
            className={field}
            value={draft.suburb}
            onChange={(e) => set({ suburb: e.target.value, city: draft.city || "Harare" })}
          >
            <option value="">{draft.city === "Harare" ? "All Harare suburbs" : "Select Harare suburb"}</option>
            {harareSuburbs.map((s) => <option key={s}>{s}</option>)}
          </select>
        ) : (
          <input
            id="f-suburb"
            type="text"
            placeholder={`e.g. Hillside in ${draft.city}`}
            className={field}
            value={draft.suburb}
            onChange={(e) => set({ suburb: e.target.value })}
          />
        )}
      </div>

      <div>
        <span className={labelClass}>Price (USD)</span>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number" min="0" inputMode="numeric" placeholder="Min"
            aria-label="Minimum price" className={field}
            value={draft.minPrice} onChange={(e) => set({ minPrice: e.target.value })}
          />
          <input
            type="number" min="0" inputMode="numeric" placeholder="Max"
            aria-label="Maximum price" className={field}
            value={draft.maxPrice} onChange={(e) => set({ maxPrice: e.target.value })}
          />
        </div>
        {priceError && <p className="mt-2 text-xs text-danger">Minimum price can't be higher than maximum.</p>}
      </div>

      <div>
        <span className={labelClass}>Bedrooms</span>
        <Segmented value={draft.bedrooms} onChange={(v) => set({ bedrooms: v })} options={countOptions} />
      </div>

      <div>
        <span className={labelClass}>Bathrooms</span>
        <Segmented value={draft.bathrooms} onChange={(v) => set({ bathrooms: v })} options={countOptions} />
      </div>

      <div>
        <span className={labelClass}>Amenities</span>
        <div className="space-y-2">
          {amenityOptions.map((a) => (
            <label key={a} className="flex cursor-pointer items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={draft.amenities.includes(a)}
                onChange={() => toggleAmenity(a)}
                className="h-4 w-4 rounded border-line accent-brand"
              />
              {a}
            </label>
          ))}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
        <input
          type="checkbox"
          checked={draft.verified}
          onChange={(e) => set({ verified: e.target.checked })}
          className="h-4 w-4 rounded border-line accent-brand"
        />
        Verified listings only
      </label>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={priceError}
          className="flex-1 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-light disabled:opacity-50"
        >
          Apply Filters
        </button>
        <button
          type="button"
          onClick={onReset}
          className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-muted transition hover:text-brand"
        >
          Reset
        </button>
      </div>
    </form>
  );
}

export default FilterSidebar;