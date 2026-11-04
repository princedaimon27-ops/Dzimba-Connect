import { supabase } from "../lib/supabase";

const BUCKET = "property-images";
const MARKER = `/${BUCKET}/`;

function pathFromUrl(url) {
  const i = url.indexOf(MARKER);
  if (i === -1) return null; // e.g. demo photos hosted elsewhere
  return decodeURIComponent(url.slice(i + MARKER.length).split("?")[0]);
}

export async function getPropertyFilePaths(propertyId) {
  const { data, error } = await supabase
    .from("property_images")
    .select("url")
    .eq("property_id", propertyId);
  if (error) {
    console.warn("Could not read photo list:", error.message);
    return [];
  }
  return data.map((row) => pathFromUrl(row.url)).filter(Boolean);
}

export async function removeFiles(paths) {
  if (!paths.length) return;
  const { error } = await supabase.storage.from(BUCKET).remove(paths);
  if (error) console.warn("Could not remove photos from storage:", error.message);
}