import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { properties as demoProperties } from "../data/properties";
import { agents as demoAgents } from "../data/agents";
import { mapProperty } from "./propertyService";

// Which demo agent "owns" each demo listing (used only without Supabase).
const DEMO_AGENT_FOR = { 1: 1, 2: 3, 3: 1, 4: 3, 5: 2, 6: 1 };

const LISTING_COLUMNS = `
  id, title, description, property_type, listing_type, price,
  bedrooms, bathrooms, garages, size_sqm, city, suburb,
  latitude, longitude, status, is_verified, is_featured,
  agent_id, owner_id, created_at,
  property_images ( url, position ),
  property_features ( feature )
`;

export async function getAgents() {
  if (!isSupabaseConfigured) return demoAgents;

  const [agentsRes, countsRes] = await Promise.all([
    supabase.from("agents").select("id, name, company, city, is_verified, rating"),
    supabase
      .from("properties")
      .select("agent_id")
      .eq("approval_status", "approved")
      .not("agent_id", "is", null),
  ]);
  if (agentsRes.error) throw agentsRes.error;
  if (countsRes.error) throw countsRes.error;

  const counts = {};
  countsRes.data.forEach((row) => {
    counts[row.agent_id] = (counts[row.agent_id] || 0) + 1;
  });

  return agentsRes.data.map((a) => ({
    id: a.id,
    name: a.name,
    company: a.company,
    city: a.city,
    verified: a.is_verified,
    rating: Number(a.rating),
    listings: counts[a.id] || 0,
  }));
}

export async function getAgentListings(agentId) {
  if (!isSupabaseConfigured) {
    return demoProperties.filter((p) => DEMO_AGENT_FOR[p.id] === Number(agentId));
  }

  const { data, error } = await supabase
    .from("properties")
    .select(LISTING_COLUMNS)
    .eq("agent_id", agentId)
    .eq("approval_status", "approved")
    .eq("status", "available")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data.map(mapProperty);
}

export async function getAgentReviews(agentId) {
  if (!isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from("reviews")
    .select("id, user_id, rating, comment, reviewer_name, created_at")
    .eq("agent_id", agentId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function submitReview({ agentId, userId, reviewerName, rating, comment }) {
  const { error } = await supabase.from("reviews").upsert(
    {
      agent_id: agentId,
      user_id: userId,
      reviewer_name: reviewerName,
      rating,
      comment: comment.trim() || null,
    },
    { onConflict: "agent_id,user_id" }
  );
  if (error) throw error;
}