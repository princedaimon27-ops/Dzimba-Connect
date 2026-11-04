import { supabase } from "../lib/supabase";

export function conversationKey(partnerId, propertyId) {
  return `${partnerId}:${propertyId ?? "none"}`;
}

export async function sendMessage({ senderId, recipientId, propertyId, body }) {
  const { data, error } = await supabase
    .from("messages")
    .insert({
      sender_id: senderId,
      recipient_id: recipientId,
      property_id: propertyId ?? null,
      body: body.trim(),
    })
    .select("id, property_id, sender_id, recipient_id, body, read_at, created_at")
    .single();
  if (error) throw error;
  return data;
}

export async function getMyMessages(userId) {
  const { data, error } = await supabase
    .from("messages")
    .select("id, property_id, sender_id, recipient_id, body, read_at, created_at, properties ( id, title )")
    .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
    .order("created_at", { ascending: true })
    .limit(1000);
  if (error) throw error;

  const partnerIds = [
    ...new Set(data.map((m) => (m.sender_id === userId ? m.recipient_id : m.sender_id))),
  ];

  const partners = {};
  if (partnerIds.length) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", partnerIds);
    (profiles || []).forEach((p) => {
      partners[p.id] = p.full_name || "Dzimba Connect user";
    });
  }

  return { messages: data, partners };
}

export async function markConversationRead({ userId, partnerId, propertyId }) {
  let q = supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("recipient_id", userId)
    .eq("sender_id", partnerId)
    .is("read_at", null);

  q = propertyId == null ? q.is("property_id", null) : q.eq("property_id", propertyId);

  const { error } = await q;
  if (error) throw error;
}