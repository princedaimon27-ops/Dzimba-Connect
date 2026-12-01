import { supabase } from "../lib/supabase";
import { needsRooms } from "../lib/propertyTypes";
import { cityCoordinates, suburbCoordinates } from "../data/properties";

const BUCKET = "property-images";
const EXTENSIONS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

const clean = (value) => (value && value.trim() ? value.trim() : null);

function resolveCoordinates(form) {
  if (form.showMap === false) return { latitude: null, longitude: null };
  const lat = Number(form.latitude);
  const lng = Number(form.longitude);
  if (Number.isFinite(lat) && Number.isFinite(lng) && form.latitude !== "" && form.longitude !== "") {
    return { latitude: lat, longitude: lng };
  }
  const coords = suburbCoordinates[form.suburb] || cityCoordinates[form.city] || null;
  return coords ? { latitude: coords[0], longitude: coords[1] } : { latitude: null, longitude: null };
}

export async function createListing({ userId, form, photos, onProgress }) {
  const uploadedPaths = [];
  let propertyId = null;

  try {
    // 1. Upload the photos to the user's own folder.
    const urls = [];
    for (let i = 0; i < photos.length; i++) {
      const { file } = photos[i];
      const path = `${userId}/${crypto.randomUUID()}.${EXTENSIONS[file.type] || "jpg"}`;

      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (error) throw error;

      uploadedPaths.push(path);
      urls.push(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
      if (onProgress) onProgress(i + 1, photos.length);
    }

    // 2. Create the listing. It starts as "pending" until it is reviewed.
    const hasRooms = needsRooms(form.propertyType);
    const { latitude, longitude } = resolveCoordinates(form);
    const combinedSuburb = clean(
      form.area && form.suburb
        ? `${form.suburb} (${form.area.trim()})`
        : form.suburb || form.area
    );

    const { data, error } = await supabase
      .from("properties")
      .insert({
        title: form.title.trim(),
        description: form.description.trim(),
        property_type: form.propertyType,
        listing_type: form.listingType,
        price: Number(form.price),
        bedrooms: hasRooms ? Number(form.bedrooms) : 0,
        bathrooms: hasRooms ? Number(form.bathrooms) : 0,
        garages: hasRooms ? Number(form.garages || 0) : 0,
        size_sqm: form.sizeSqm ? Number(form.sizeSqm) : null,
        city: form.city,
        suburb: combinedSuburb,
        address: clean(form.address),
        latitude,
        longitude,
        owner_id: userId,
        contact_phone: clean(form.phone),
        contact_whatsapp: clean(form.whatsapp),
        contact_email: clean(form.email),
        status: "available",
        approval_status: "pending",
        is_verified: false,
        is_featured: false,
      })
      .select("id")
      .single();
    if (error) throw error;
    propertyId = data.id;

    // 3. Attach photos and features.
    const { error: imageError } = await supabase
      .from("property_images")
      .insert(urls.map((url, position) => ({ property_id: propertyId, url, position })));
    if (imageError) throw imageError;

    if (form.features.length) {
      const { error: featureError } = await supabase
        .from("property_features")
        .insert(form.features.map((feature) => ({ property_id: propertyId, feature })));
      if (featureError) throw featureError;
    }

    return propertyId;
  } catch (err) {
    // Roll back so a failed submit doesn't leave half a listing behind.
    if (propertyId) {
      await supabase.from("properties").delete().eq("id", propertyId).eq("owner_id", userId);
    }
    if (uploadedPaths.length) {
      await supabase.storage.from(BUCKET).remove(uploadedPaths);
    }
    throw err;
  }
}