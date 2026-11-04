import { supabase, isSupabaseConfigured } from "../lib/supabase";

export async function createViewingRequest({ propertyId, userId, date, time, message }) {
  if (!isSupabaseConfigured) throw new Error("Supabase is not configured.");

  const { error } = await supabase.from("viewing_requests").insert({
    property_id: propertyId,
    user_id: userId,
    requested_date: date,
    requested_time: time,
    message: message.trim() || null,
  });
  if (error) throw error;
}