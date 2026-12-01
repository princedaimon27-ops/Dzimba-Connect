import { supabase } from "../lib/supabase";
import { getPropertyFilePaths, removeFiles } from "./storageService";

export async function getDashboardCounts(userId) {
  const head = { count: "exact", head: true };
  const [messages, viewings, listings] = await Promise.all([
    supabase.from("messages").select("id", head).eq("recipient_id", userId).is("read_at", null),
    supabase.from("viewing_requests").select("id", head).eq("user_id", userId).neq("status", "cancelled"),
    supabase.from("properties").select("id", head).eq("owner_id", userId),
  ]);

  const failed = [messages, viewings, listings].find((r) => r.error);
  if (failed) throw failed.error;

  return {
    messages: messages.count ?? 0,
    viewings: viewings.count ?? 0,
    listings: listings.count ?? 0,
  };
}

export async function getMyViewingRequests(userId) {
  const { data, error } = await supabase
    .from("viewing_requests")
    .select("id, requested_date, requested_time, message, status, created_at, properties ( id, title, suburb, city )")
    .eq("user_id", userId)
    .order("requested_date", { ascending: false });
  if (error) throw error;

  return data.map((r) => ({
    id: r.id,
    date: r.requested_date,
    time: r.requested_time,
    message: r.message,
    status: r.status,
    property: r.properties,
  }));
}

export async function getIncomingViewingRequests(ownerId) {
  const { data: props, error: propErr } = await supabase
    .from("properties")
    .select("id")
    .eq("owner_id", ownerId);
  if (propErr) throw propErr;
  const propIds = (props || []).map((p) => p.id);
  if (propIds.length === 0) return [];

  const { data, error } = await supabase
    .from("viewing_requests")
    .select("id, requested_date, requested_time, message, status, created_at, user_id, properties ( id, title, suburb, city )")
    .in("property_id", propIds)
    .order("requested_date", { ascending: false });
  if (error) throw error;

  return data.map((r) => ({
    id: r.id,
    date: r.requested_date,
    time: r.requested_time,
    message: r.message,
    status: r.status,
    property: r.properties,
  }));
}

export async function updateViewingStatusAsOwner(id, status) {
  const { error } = await supabase
    .from("viewing_requests")
    .update({ status })
    .eq("id", id);
  if (error) throw error;
}

export async function cancelViewingRequest(id, userId) {
  const { error } = await supabase
    .from("viewing_requests")
    .update({ status: "cancelled" })
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
}

export async function getMyListings(userId) {
  const { data, error } = await supabase
    .from("properties")
    .select("id, title, price, listing_type, city, suburb, status, approval_status, created_at")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function updateListingStatus(id, userId, status) {
  const { error } = await supabase
    .from("properties")
    .update({ status })
    .eq("id", id)
    .eq("owner_id", userId);
  if (error) throw error;
}

export async function deleteListing(id, userId) {
  // Note the photo files first, because deleting the listing removes the list of them.
  const paths = await getPropertyFilePaths(id);

  const { data, error } = await supabase
    .from("properties")
    .delete()
    .eq("id", id)
    .eq("owner_id", userId)
    .select("id");
  if (error) throw error;
  if (!data || data.length === 0) throw new Error("Listing could not be deleted.");

  await removeFiles(paths);
}

export async function updateProfile(userId, { fullName, phone }) {
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, phone })
    .eq("id", userId);
  if (error) throw error;
}