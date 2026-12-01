import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { properties as demoProperties } from "../data/properties";
import { agents as demoAgents } from "../data/agents";
import { filterDemo, sortList, typesFor, listingToDb } from "../lib/filters";

// Public columns only. The private "address" column is deliberately left out.
const PROPERTY_COLUMNS = `
  id, title, description, property_type, listing_type, price,
  bedrooms, bathrooms, garages, size_sqm, city, suburb,
  latitude, longitude, status, is_verified, is_featured,
  agent_id, owner_id, created_at,
  property_images ( url, position ),
  property_features ( feature )
`;

export function mapProperty(row) {
  const images = [...(row.property_images || [])].sort(
    (a, b) => a.position - b.position
  );
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    type: row.property_type,
    listingType: row.listing_type,
    price: Number(row.price),
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    garages: row.garages,
    sizeSqm: row.size_sqm,
    city: row.city,
    suburb: row.suburb,
    latitude: row.latitude,
    longitude: row.longitude,
    status: row.status,
    verified: row.is_verified,
    featured: row.is_featured,
    agentId: row.agent_id,
    ownerId: row.owner_id,
    createdAt: row.created_at,
    image: images[0]?.url || "",
    images: images.map((i) => i.url),
    features: (row.property_features || []).map((f) => f.feature),
  };
}

export async function getFeaturedProperties(limit = 6) {
  if (!isSupabaseConfigured) return demoProperties.slice(0, limit);

  try {
    const { data, error } = await supabase
      .from("properties")
      .select(PROPERTY_COLUMNS)
      .eq("approval_status", "approved")
      .eq("status", "available")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;
    if (!data || data.length === 0) return demoProperties.slice(0, limit);
    return data.map(mapProperty);
  } catch (err) {
    console.warn("Supabase unavailable, using demo data:", err.message);
    return demoProperties.slice(0, limit);
  }
}

export async function searchProperties(f) {
  let results;

  if (!isSupabaseConfigured) {
    results = sortList(filterDemo(demoProperties, f), f.sort);
  } else {
    let q = supabase
      .from("properties")
      .select(PROPERTY_COLUMNS)
      .eq("approval_status", "approved")
      .eq("status", "available");

    const listing = listingToDb(f.listing);
    if (listing) q = q.eq("listing_type", listing);

    const types = typesFor(f);
    if (types) q = q.in("property_type", types);

    if (f.city) q = q.eq("city", f.city);
    if (f.suburb) q = q.ilike("suburb", `%${f.suburb.trim()}%`);
    if (f.minPrice) q = q.gte("price", Number(f.minPrice));
    if (f.maxPrice) q = q.lte("price", Number(f.maxPrice));
    if (f.bedrooms) q = q.gte("bedrooms", Number(f.bedrooms));
    if (f.bathrooms) q = q.gte("bathrooms", Number(f.bathrooms));
    if (f.verified) q = q.eq("is_verified", true);

    if (f.sort === "price_asc") q = q.order("price", { ascending: true });
    else if (f.sort === "price_desc") q = q.order("price", { ascending: false });
    else q = q.order("created_at", { ascending: false });

    const { data, error } = await q.limit(100);
    if (error) throw error;
    results = (data || []).map(mapProperty);
  }

  // Amenities live in a separate table, so match them here (all must be present).
  if (f.amenities.length) {
    results = results.filter((p) =>
      f.amenities.every((a) => (p.features || []).includes(a))
    );
  }

  return results;
}

// Which demo agent "owns" each demo listing (used only without Supabase).
const DEMO_AGENT_FOR = { 1: 1, 2: 3, 3: 1, 4: 3, 5: 2, 6: 1 };

export async function getPropertyById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return null;

  if (!isSupabaseConfigured) {
    const p = demoProperties.find((x) => x.id === numericId);
    return p ? { ...p, agentId: DEMO_AGENT_FOR[p.id] } : null;
  }

  const { data, error } = await supabase
    .from("properties")
    .select(PROPERTY_COLUMNS)
    .eq("id", numericId)
    .maybeSingle();

  if (error) throw error;
  return data ? mapProperty(data) : null;
}

export async function getAgentById(id) {
  if (!id) return null;

  if (!isSupabaseConfigured) {
    return demoAgents.find((a) => a.id === Number(id)) || null;
  }

  try {
    const { data, error } = await supabase
      .from("agents")
      .select("id, profile_id, name, company, city, bio, phone, whatsapp, email, is_verified, rating")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;

    const { count } = await supabase
      .from("properties")
      .select("id", { count: "exact", head: true })
      .eq("agent_id", id)
      .eq("approval_status", "approved");

    return {
      id: data.id,
      profileId: data.profile_id,
      name: data.name,
      company: data.company,
      city: data.city,
      bio: data.bio,
      phone: data.phone,
      whatsapp: data.whatsapp,
      email: data.email,
      verified: data.is_verified,
      rating: Number(data.rating),
      listings: count ?? 0,
    };
  } catch (err) {
    console.warn("Could not load agent:", err.message);
    return null;
  }
}

export async function getSimilarProperties(property, limit = 3) {
  if (!isSupabaseConfigured) {
    return demoProperties
      .filter((p) => p.id !== property.id && p.listingType === property.listingType)
      .slice(0, limit);
  }

  try {
    const { data, error } = await supabase
      .from("properties")
      .select(PROPERTY_COLUMNS)
      .eq("approval_status", "approved")
      .eq("status", "available")
      .eq("listing_type", property.listingType)
      .neq("id", property.id)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data || []).map(mapProperty);
  } catch (err) {
    console.warn("Could not load similar properties:", err.message);
    return [];
  }
}

export async function getPropertiesByIds(ids) {
  if (!ids || ids.length === 0) return [];

  if (!isSupabaseConfigured) {
    return demoProperties.filter((p) => ids.includes(p.id));
  }

  const { data, error } = await supabase
    .from("properties")
    .select(PROPERTY_COLUMNS)
    .in("id", ids)
    .eq("approval_status", "approved");
  if (error) throw error;
  return (data || []).map(mapProperty);
}