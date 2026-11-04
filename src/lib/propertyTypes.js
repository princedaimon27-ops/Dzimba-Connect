export const LAND_TYPES = ["Residential Stand", "Commercial Stand", "Farm", "Agricultural Land"];

export const COMMERCIAL_TYPES = [
  "Office", "Shop", "Warehouse", "Industrial Property", "Commercial Building",
];

// Bedrooms, bathrooms and garages only make sense for residential buildings.
export function needsRooms(type) {
  return !LAND_TYPES.includes(type) && !COMMERCIAL_TYPES.includes(type);
}