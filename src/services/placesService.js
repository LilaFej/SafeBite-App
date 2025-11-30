import config from "../../config";

const API_KEY = config.GOOGLE_PLACES_API_KEY;

function buildPhotoUrl(photo_reference, maxwidth = 800) {
  if (!photo_reference) return null;
  return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxwidth}&photoreference=${photo_reference}&key=${API_KEY}`;
}


export async function nearbySearch(lat, lng, radius = 2000, keyword = null) {
  try {
    let url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=restaurant&key=${API_KEY}`;
    if (keyword) {
      url += `&keyword=${encodeURIComponent(keyword)}`;
    }
    const res = await fetch(url);
    const json = await res.json();
    if (json.status !== "OK" && json.status !== "ZERO_RESULTS") {
      throw new Error(json.error_message || json.status);
    }
    return json.results.map((r) => ({
      place_id: r.place_id,
      name: r.name,
      rating: r.rating,
      vicinity: r.vicinity,
      location: r.geometry?.location,
      photo_reference: r.photos?.[0]?.photo_reference,
      photoUrl: r.photos?.[0] ? buildPhotoUrl(r.photos[0].photo_reference, 800) : null,
      types: r.types || []
    }));
  } catch (e) {
    console.error("nearbySearch error", e);
    throw e;
  }
}


export async function placeDetails(place_id) {
  try {
    const fields = [
      "name",
      "rating",
      "formatted_address",
      "opening_hours",
      "photos",
      "place_id",
      "types",
      "formatted_phone_number"
    ];
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place_id}&fields=${fields.join(",")}&key=${API_KEY}`;
    const res = await fetch(url);
    const json = await res.json();
    if (json.status !== "OK") throw new Error(json.status);
    const p = json.result;
    return {
      place_id: p.place_id,
      name: p.name,
      rating: p.rating,
      address: p.formatted_address,
      opening_hours: p.opening_hours,
      phone: p.formatted_phone_number,
      photo_reference: p.photos?.[0]?.photo_reference,
      photoUrl: p.photos?.[0] ? buildPhotoUrl(p.photos[0].photo_reference, 1000) : null,
      types: p.types
    };
  } catch (e) {
    console.error("placeDetails error", e);
    throw e;
  }
}
