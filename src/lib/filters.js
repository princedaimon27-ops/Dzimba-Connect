const COMMERCIAL_TYPES = [
  "Office", "Shop", "Warehouse", "Industrial Property",
  "Commercial Building", "Commercial Stand",
];
const STAND_TYPES = ["Residential Stand", "Commercial Stand"];

const LISTING_TO_DB = { buy: "sale", sale: "sale", rent: "rent", shortstay: "shortstay" };

export function listingToDb(listing) {
  return LISTING_TO_DB[listing] || "";
}

// A specific type wins over a category.
export function typesFor(f) {
  if (f.type) return [f.type];
  if (f.category === "commercial") return COMMERCIAL_TYPES;
  if (f.category === "stands") return STAND_TYPES;
  return null;
}

export function readFilters(params) {
  return {
    listing: params.get("listing") || "",
    type: params.get("type") || "",
    category: params.get("category") || "",
    city: params.get("city") || "",
    suburb: params.get("suburb") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    bedrooms: params.get("bedrooms") || "",
    bathrooms: params.get("bathrooms") || "",
    amenities: params.getAll("amenity"),
    verified: params.get("verified") === "1",
    sort: params.get("sort") || "newest",
  };
}

export function toSearchParams(filters) {
  const p = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (key === "amenities") {
      value.forEach((a) => p.append("amenity", a));
    } else if (key === "verified") {
      if (value) p.set("verified", "1");
    } else if (value && !(key === "sort" && value === "newest")) {
      p.set(key, value);
    }
  });
  return p;
}

export function sortList(list, sort) {
  const copy = [...list];
  if (sort === "price_asc") copy.sort((a, b) => a.price - b.price);
  else if (sort === "price_desc") copy.sort((a, b) => b.price - a.price);
  else {
    copy.sort((a, b) =>
      a.createdAt && b.createdAt
        ? new Date(b.createdAt) - new Date(a.createdAt)
        : b.id - a.id
    );
  }
  return copy;
}

// Used for the demo data (no Supabase).
export function filterDemo(list, f) {
  const types = typesFor(f);
  const listing = listingToDb(f.listing);
  return list.filter(
    (p) =>
      (!listing || p.listingType === listing) &&
      (!types || types.includes(p.type)) &&
      (!f.city || p.city === f.city) &&
      (!f.suburb || (p.suburb || "").toLowerCase().includes(f.suburb.trim().toLowerCase())) &&
      (!f.minPrice || p.price >= Number(f.minPrice)) &&
      (!f.maxPrice || p.price <= Number(f.maxPrice)) &&
      (!f.bedrooms || p.bedrooms >= Number(f.bedrooms)) &&
      (!f.bathrooms || p.bathrooms >= Number(f.bathrooms)) &&
      (!f.verified || p.verified)
  );
}