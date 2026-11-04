import { supabase } from "../lib/supabase";
import { getPropertyFilePaths, removeFiles } from "./storageService";

// Row Level Security can silently skip rows, so confirm something actually changed.
async function mustAffectRow(query) {
  const { data, error } = await query.select("id");
  if (error) throw error;
  if (!data || data.length === 0) {
    throw new Error("No rows changed. Are you signed in as an admin?");
  }
}

export async function getAdminCounts() {
  const head = { count: "exact", head: true };
  const [properties, pending, users, agents] = await Promise.all([
    supabase.from("properties").select("id", head),
    supabase.from("properties").select("id", head).eq("approval_status", "pending"),
    supabase.from("profiles").select("id", head),
    supabase.from("agents").select("id", head),
  ]);

  const failed = [properties, pending, users, agents].find((r) => r.error);
  if (failed) throw failed.error;

  return {
    properties: properties.count ?? 0,
    pending: pending.count ?? 0,
    users: users.count ?? 0,
    agents: agents.count ?? 0,
  };
}

export async function getAdminProperties() {
  const { data, error } = await supabase
    .from("properties")
    .select(
      `id, title, price, listing_type, property_type, city, suburb, status,
       approval_status, is_verified, is_featured, created_at, owner_id,
       property_images ( url, position )`
    )
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;

  // Look up owner names separately so we don't depend on a table relationship.
  const ownerIds = [...new Set(data.map((p) => p.owner_id).filter(Boolean))];
  const owners = {};
  if (ownerIds.length) {
    const { data: profiles, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", ownerIds);
    if (profileError) throw profileError;
    profiles.forEach((p) => {
      owners[p.id] = p;
    });
  }

  return data.map((p) => ({ ...p, owner: owners[p.owner_id] || null }));
}

export async function updateProperty(id, changes) {
  await mustAffectRow(supabase.from("properties").update(changes).eq("id", id));
}

export async function deletePropertyAsAdmin(id) {
  const paths = await getPropertyFilePaths(id);
  await mustAffectRow(supabase.from("properties").delete().eq("id", id));
  await removeFiles(paths);
}

export async function getAdminUsers() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, phone, role, is_admin, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return data;
}

export async function getAdminAgents() {
  const { data, error } = await supabase
    .from("agents")
    .select("id, name, company, city, is_verified, rating, profile_id")
    .order("id", { ascending: true });
  if (error) throw error;
  return data;
}

export async function setAgentVerified(id, isVerified) {
  await mustAffectRow(supabase.from("agents").update({ is_verified: isVerified }).eq("id", id));
}