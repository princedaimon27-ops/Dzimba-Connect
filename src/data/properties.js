export const cities = [
  "Harare", "Bulawayo", "Mutare", "Gweru", "Masvingo", "Kwekwe",
  "Chitungwiza", "Marondera", "Kadoma", "Norton", "Victoria Falls", "Chinhoyi",
];

export const harareSuburbs = [
  "Borrowdale", "Borrowdale Brooke", "Avondale", "Mount Pleasant", "Eastlea",
  "Greendale", "Marlborough", "Highlands", "Newlands", "Hatfield", "Waterfalls",
  "Westgate", "Emerald Hill", "Mabelreign", "Kuwadzana", "Mbare", "Budiriro",
  "Zimre Park", "Eastview", "Ruwa",
];

// Approximate city-centre / area coordinates for general-area map embeds (never exact street addresses).
export const cityCoordinates = {
  Harare: [-17.8252, 31.0335],
  Bulawayo: [-20.1325, 28.6265],
  Mutare: [-18.9707, 32.6709],
  Gweru: [-19.45, 29.8167],
  Masvingo: [-20.0637, 30.8277],
  Kwekwe: [-18.9281, 29.8149],
  Chitungwiza: [-18.0127, 31.0756],
  Marondera: [-18.1853, 31.5519],
  Kadoma: [-18.3333, 29.9153],
  Norton: [-17.8833, 30.7],
  "Victoria Falls": [-17.9329, 25.8307],
  Chinhoyi: [-17.3667, 30.2],
};

export const suburbCoordinates = {
  Borrowdale: [-17.76, 31.09],
  "Borrowdale Brooke": [-17.73, 31.11],
  Avondale: [-17.8, 31.03],
  "Mount Pleasant": [-17.77, 31.05],
  Eastlea: [-17.82, 31.08],
  Greendale: [-17.81, 31.11],
  Marlborough: [-17.75, 30.99],
  Highlands: [-17.79, 31.09],
  Newlands: [-17.81, 31.07],
  Hatfield: [-17.88, 31.08],
  Waterfalls: [-17.9, 31.03],
  Westgate: [-17.77, 30.97],
  "Emerald Hill": [-17.78, 31.02],
  Mabelreign: [-17.79, 30.99],
  Kuwadzana: [-17.83, 30.93],
  Mbare: [-17.86, 31.03],
  Budiriro: [-17.89, 30.93],
  "Zimre Park": [-17.85, 31.2],
  Eastview: [-17.84, 31.17],
  Ruwa: [-17.89, 31.24],
};

export const propertyTypeGroups = [
  { label: "Residential", types: ["House", "Apartment", "Flat", "Townhouse", "Cottage", "Room"] },
  { label: "Land", types: ["Residential Stand", "Commercial Stand", "Farm", "Agricultural Land"] },
  { label: "Commercial", types: ["Office", "Shop", "Warehouse", "Industrial Property", "Commercial Building"] },
];

export const propertyTypes = propertyTypeGroups.flatMap((g) => g.types);

export const amenityOptions = [
  "Borehole", "Solar", "Parking", "Garden", "Security", "Swimming pool", "Fitted kitchen",
];

// Demo data only. Used when Supabase isn't configured.
export const properties = [
  {
    id: 1, title: "Modern Family Home", type: "House", listingType: "sale",
    suburb: "Borrowdale", city: "Harare", price: 185000,
    bedrooms: 4, bathrooms: 3, garages: 2, verified: true,
    features: ["Borehole", "Solar", "Fitted kitchen", "Parking", "Garden", "Security"],
    image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=900&q=70",
  },
  {
    id: 2, title: "Spacious 3 Bedroom Townhouse", type: "Townhouse", listingType: "rent",
    suburb: "Avondale", city: "Harare", price: 1200,
    bedrooms: 3, bathrooms: 2, garages: 1, verified: true,
    features: ["Parking", "Security", "Fitted kitchen"],
    image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=900&q=70",
  },
  {
    id: 3, title: "Residential Stand with Services", type: "Residential Stand", listingType: "sale",
    suburb: "Ruwa", city: "Harare", price: 22000,
    bedrooms: 0, bathrooms: 0, garages: 0, verified: false,
    features: ["Borehole"],
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=70",
  },
  {
    id: 4, title: "Executive Cottage", type: "Cottage", listingType: "rent",
    suburb: "Mount Pleasant", city: "Harare", price: 650,
    bedrooms: 2, bathrooms: 1, garages: 1, verified: true,
    features: ["Parking", "Garden", "Fitted kitchen"],
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=70",
  },
  {
    id: 5, title: "Contemporary 4 Bedroom House", type: "House", listingType: "sale",
    suburb: "Hillside", city: "Bulawayo", price: 120000,
    bedrooms: 4, bathrooms: 2, garages: 2, verified: false,
    features: ["Borehole", "Parking", "Garden", "Swimming pool"],
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=70",
  },
  {
    id: 6, title: "Cosy 2 Bedroom Apartment", type: "Apartment", listingType: "rent",
    suburb: "Greendale", city: "Harare", price: 500,
    bedrooms: 2, bathrooms: 1, garages: 1, verified: true,
    features: ["Parking", "Security", "Solar"],
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=900&q=70",
  },
];