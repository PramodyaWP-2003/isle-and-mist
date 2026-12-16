import { supabase } from "../lib/supabaseClient";

import {
  mapDestination,
  mapDestinationDetails,
} from "../utils/destinationMapper";

const PAGE_SIZE = 100;

function checkError(error) {
  if (error) {
    throw new Error(error.message);
  }
}

// Retrieve all published destinations.

export async function getDestinations() {
  const records = [];

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("destinations")
      .select("*")
      .eq("status", "published")
      .order("name", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);

    checkError(error);

    const page = data ?? [];

    records.push(...page);

    if (page.length < PAGE_SIZE) {
      break;
    }

    offset += PAGE_SIZE;
  }

  return records.map(mapDestination);
}

// Retrieve published featured destinations.

export async function getFeaturedDestinations(
  limit = 4
) {
  const safeLimit = Math.min(
    20,
    Math.max(1, Math.floor(Number(limit) || 4))
  );

  const { data, error } = await supabase
    .from("destinations")
    .select("*")
    .eq("status", "published")
    .eq("featured", true)
    .order("rating", { ascending: false })
    .order("name", { ascending: true })
    .order("id", { ascending: true })
    .limit(safeLimit);

  checkError(error);

  return (data ?? []).map(mapDestination);
}

// Retrieve destinations by category.

export async function getDestinationsByCategory(
  category
) {
  const destinations = await getDestinations();

  const value = String(category ?? "")
    .trim()
    .toLowerCase();

  if (!value || value === "all") {
    return destinations;
  }

  return destinations.filter(
    (destination) =>
      destination.category.toLowerCase() === value
  );
}

// Search published destinations.

export async function searchDestinations(
  searchTerm
) {
  const destinations = await getDestinations();

  const search = String(searchTerm ?? "")
    .trim()
    .toLowerCase();

  if (!search) {
    return destinations;
  }

  return destinations.filter((destination) => {
    const searchableText = [
      destination.id,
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

// Retrieve complete destination details.

export async function getDestinationBySlug(slug) {
  if (
    !slug ||
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)
  ) {
    return null;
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

  checkError(error);

  return data
    ? mapDestinationDetails(data)
    : null;
}