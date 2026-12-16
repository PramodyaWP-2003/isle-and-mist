
import { supabase } from "../lib/supabaseClient";

async function requireUser() {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    throw new Error("Please log in to manage your saved trips.");
  }

  return data.user;
}

function mapSavedTrip(row) {
  return {
    id: row.id,
    name: row.name,

    selectedDestinations:
      row.selected_destinations || [],

    selectedInterests:
      row.selected_interests || [],

    preferences: {
      ...row.preferences,
      name: row.name,
      date: row.start_date,
      duration: row.duration,
      travelers: row.travelers,
      style: row.travel_style,
      budget: row.budget ?? "",
    },

    itinerary: row.itinerary || [],
    cost: row.cost_breakdown || {},

    packageId: row.package_reference?.packageId || "",
    packageReference: row.package_reference || null,

    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function normalizeTrip(trip) {
  const preferences = trip.preferences || {};

  const name = String(
    preferences.name || trip.name || ""
  ).trim();

  const duration = Number(preferences.duration);
  const travelers = Number(preferences.travelers);

  if (!name || name.length > 120) {
    throw new Error("Please enter a valid trip name.");
  }

  if (!Number.isInteger(duration) ||
      duration < 1 || duration > 14) {
    throw new Error("Trip duration must be 1–14 days.");
  }

  if (!Number.isInteger(travelers) ||
      travelers < 1 || travelers > 12) {
    throw new Error("Travelers must be between 1 and 12.");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(
    preferences.date || ""
  )) {
    throw new Error("Please select a valid travel date.");
  }

  if (!["budget", "standard", "luxury"].includes(
    preferences.style
  )) {
    throw new Error("Invalid travel style.");
  }

  if (!Array.isArray(trip.selectedDestinations) ||
      !trip.selectedDestinations.length) {
    throw new Error("Select at least one destination.");
  }

  if (!Array.isArray(trip.itinerary) ||
      trip.itinerary.length !== duration) {
    throw new Error("Invalid trip itinerary.");
  }

  const budget =
    preferences.budget === "" ||
    preferences.budget == null
      ? null
      : Number(preferences.budget);

  const estimatedCost = Number(trip.cost?.total);

  if (budget !== null &&
      (!Number.isFinite(budget) || budget < 0)) {
    throw new Error("Invalid trip budget.");
  }

  if (!Number.isFinite(estimatedCost) ||
      estimatedCost < 0) {
    throw new Error("Invalid estimated trip cost.");
  }

  return {
    name,
    start_date: preferences.date,
    duration,
    travelers,
    travel_style: preferences.style,
    budget,
    estimated_cost: estimatedCost,

    selected_destinations:
      trip.selectedDestinations,

    selected_interests:
      trip.selectedInterests || [],

    preferences,
    itinerary: trip.itinerary,
    cost_breakdown: trip.cost,

    package_reference: trip.packageReference
      ? {
          ...trip.packageReference,
          packageId: trip.packageId || "",
        }
      : null,
  };
}

export async function getSavedTrips() {
  const user = await requireUser();

  const { data, error } = await supabase
    .from("saved_trips")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) throw error;

  return (data || []).map(mapSavedTrip);
}

export async function getTripById(id) {
  const user = await requireUser();

  const { data, error } = await supabase
    .from("saved_trips")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw error;

  return data ? mapSavedTrip(data) : null;
}

export async function saveTrip(trip) {
  const user = await requireUser();

  const values = normalizeTrip(trip);

  let query;

  if (trip.id) {
    query = supabase
      .from("saved_trips")
      .update(values)
      .eq("id", trip.id)
      .eq("user_id", user.id);
  } else {
    query = supabase
      .from("saved_trips")
      .insert({
        ...values,
        user_id: user.id,
      });
  }

  const { data, error } = await query
    .select()
    .single();

  if (error) throw error;

  window.dispatchEvent(
    new Event("isle-and-mist-data-change")
  );

  return mapSavedTrip(data);
}

export async function deleteTrip(id) {
  const user = await requireUser();

  const { error } = await supabase
    .from("saved_trips")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .single();

  if (error) throw error;

  window.dispatchEvent(
    new Event("isle-and-mist-data-change")
  );

  return getSavedTrips();
}
