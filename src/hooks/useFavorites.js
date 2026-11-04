import { useState, useEffect, useCallback } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const KEY = "dzimba_favorites";

function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export default function useFavorites() {
  const { user } = useAuth();
  const toast = useToast();
  const userId = user?.id;
  const [ids, setIds] = useState(readLocal);

  useEffect(() => {
    if (!isSupabaseConfigured || !userId) {
      setIds(readLocal());
      return;
    }

    let active = true;
    (async () => {
      // Merge anything saved while logged out into the account.
      const local = readLocal();
      if (local.length) {
        await supabase.from("favorites").upsert(
          local.map((propertyId) => ({ user_id: userId, property_id: propertyId })),
          { onConflict: "user_id,property_id", ignoreDuplicates: true }
        );
        try {
          localStorage.removeItem(KEY);
        } catch {}
      }

      const { data, error } = await supabase
        .from("favorites")
        .select("property_id")
        .eq("user_id", userId);
      if (active && !error) setIds(data.map((r) => r.property_id));
    })();

    return () => {
      active = false;
    };
  }, [userId]);

  const toggle = useCallback(
    async (id) => {
      const has = ids.includes(id);
      const next = has ? ids.filter((x) => x !== id) : [...ids, id];
      setIds(next);

      if (userId && isSupabaseConfigured) {
        const { error } = has
          ? await supabase.from("favorites").delete().eq("user_id", userId).eq("property_id", id)
          : await supabase.from("favorites").insert({ user_id: userId, property_id: id });
        if (error) {
          console.error("Could not update favourites:", error.message);
          setIds(ids); // undo
          toast.show("Something went wrong. Please try again.", "error");
          return;
        }
      } else {
        try {
          localStorage.setItem(KEY, JSON.stringify(next));
        } catch {}
      }

      toast.show(has ? "Removed from saved." : "Property saved.");
    },
    [ids, userId, toast]
  );

  return { ids, toggle };
}