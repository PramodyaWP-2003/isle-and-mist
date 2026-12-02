
import { supabase } from "../lib/supabaseClient";

import {
  mapDestination,
  mapDestinationDetails,
} from "../utils/destinationMapper";

// Get all published destinations

export async function getDestinations() {
  const { data, error } = await supabase
    .from("destinations")
    .select("*")
    .eq("status", "published")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map(mapDestination);
}

// Get featured destinations

export async function getFeaturedDestinations(
  limit = 4
) {
  const { data, error } = await supabase
    .from("destinations")
    .select("*")
    .eq("status", "published")
    .eq("featured", true)
    .order("rating", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map(mapDestination);
}

// Get destinations by category

export async function getDestinationsByCategory(
  category
) {
  const { data, error } = await supabase
    .from("destinations")
    .select("*")
    .eq("status", "published")
    .ilike("category", category)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map(mapDestination);
}

// Search destinations

export async function searchDestinations(
  searchTerm
) {
  const destinations = await getDestinations();

  const search = searchTerm
    .trim()
    .toLowerCase();

  if (!search) {
    return destinations;
  }

  return destinations.filter((destination) => {
    const searchableText = [
      destination.name,
      destination.location,
      destination.category,
      destination.description,
      ...destination.experiences,
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(search);
  });
}

// Get complete destination details

export async function getDestinationBySlug(slug) {
  if (!slug) {
    throw new Error(
      "Destination slug is required."
    );
  }

  const { data, error } = await supabase
    .from("destinations")
    .select(`
      *,
      destination_images (*),
      destination_attractions (*),
      destination_activities (*),
      destination_tips (*)
    `)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return mapDestinationDetails(data);
}
