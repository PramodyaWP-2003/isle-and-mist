
import { supabase } from "../lib/supabaseClient";

async function requireUser() {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    throw new Error(
      "Please log in to manage your favorites."
    );
  }

  return data.user;
}

export async function getFavorites() {
  const user = await requireUser();

  const { data, error } = await supabase
    .from("favorites")
    .select("destination_id, destinations(slug)")
    .eq("user_id", user.id);

  if (error) throw error;

  return (data || [])
    .map((item) => item.destinations?.slug)
    .filter(Boolean);
}

export async function addFavorite(slug) {
  const user = await requireUser();

  const { data: destination, error: destinationError } =
    await supabase
      .from("destinations")
      .select("id")
      .eq("slug", slug)
      .eq("status", "published")
      .single();

  if (destinationError || !destination) {
    throw new Error("Destination is unavailable.");
  }

  const { error } = await supabase
    .from("favorites")
    .insert({
      user_id: user.id,
      destination_id: destination.id,
    });

  if (error && error.code !== "23505") {
    throw error;
  }

  window.dispatchEvent(
    new Event("isle-and-mist-data-change")
  );

  return getFavorites();
}

export async function removeFavorite(slug) {
  const user = await requireUser();

  const { data: destination, error: destinationError } =
    await supabase
      .from("destinations")
      .select("id")
      .eq("slug", slug)
      .single();

  if (destinationError) {
    throw destinationError;
  }

  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("user_id", user.id)
    .eq("destination_id", destination.id);

  if (error) throw error;

  window.dispatchEvent(
    new Event("isle-and-mist-data-change")
  );

  return getFavorites();
}

export async function toggleFavorite(slug) {
  const favorites = await getFavorites();

  return favorites.includes(slug)
    ? removeFavorite(slug)
    : addFavorite(slug);
}
