
import { supabase } from "../lib/supabaseClient";

import {
  cleanupDestinationStorage,
} from "./destinationMediaService";

async function verifyAdminAccess() {
  const { data, error } =
    await supabase.rpc("is_admin");

  if (error) {
    throw new Error(error.message);
  }

  if (data !== true) {
    throw new Error(
      "Administrator access is required."
    );
  }
}

function handleDatabaseError(error) {
  if (!error) return;

  if (error.code === "23505") {
    throw new Error(
      "A destination with this slug already exists."
    );
  }

  if (error.code === "23514") {
    throw new Error(
      "Some destination values are invalid."
    );
  }

  if (error.code === "42501") {
    throw new Error(
      "You do not have permission to perform this action."
    );
  }

  throw new Error(error.message);
}

function prepareDestination(values) {
  return {
    name: values.name,
    slug: values.slug,
    location: values.location,
    category: values.category,
    description: values.description,
    overview: values.overview,
    cover_image_url:
      values.cover_image_url || null,
    rating: values.rating,
    experiences: values.experiences,
    best_time: values.best_time || null,
    suggested_stay: values.suggested_stay || null,
    climate: values.climate || null,
    destination_type:
      values.destination_type || null,
    transport: values.transport || null,
    budget: values.budget || null,
    perfect_for: values.perfect_for,
    featured: values.featured,
    status: values.status,
  };
}

export async function getAdminDestinations() {
  await verifyAdminAccess();

  const allDestinations = [];

  const pageSize = 100;

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("destinations")
      .select("*")
      .order("id", { ascending: true })
      .range(offset, offset + pageSize - 1);

    handleDatabaseError(error);

    const records = data ?? [];

    allDestinations.push(...records);

    if (records.length < pageSize) {
      break;
    }

    offset += pageSize;
  }

  return allDestinations.sort(
    (a, b) =>
      new Date(b.updated_at) -
      new Date(a.updated_at)
  );
}

export async function getAdminDestinationById(id) {
  await verifyAdminAccess();

  const { data, error } = await supabase
    .from("destinations")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  handleDatabaseError(error);

  if (!data) {
    throw new Error("Destination not found.");
  }

  return data;
}

export async function createDestination(values) {
  await verifyAdminAccess();

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  handleDatabaseError(authError);

  if (!authData.user) {
    throw new Error("Please log in again.");
  }

  const { data, error } = await supabase
    .from("destinations")
    .insert({
      ...prepareDestination(values),
      created_by: authData.user.id,
    })
    .select()
    .single();

  handleDatabaseError(error);

  return data;
}

export async function updateDestination(
  id,
  values
) {
  const existing =
    await getAdminDestinationById(id);

  const payload = prepareDestination(values);

  if (existing.cover_image_storage_path) {
    if (
      payload.cover_image_url !==
      existing.cover_image_url
    ) {
      throw new Error(
        "This cover image is managed by Supabase Storage. Use Media Management to replace or remove it."
      );
    }
  }

  // Do not overwrite a managed cover during
  // an ordinary destination information update.

  if (existing.cover_image_storage_path) {
    delete payload.cover_image_url;
  }

  let query = supabase
    .from("destinations")
    .update(payload)
    .eq("id", id);

  if (!existing.cover_image_storage_path) {
    query = query.is(
      "cover_image_storage_path",
      null
    );
  }

  const { data, error } = await query
    .select()
    .single();

  handleDatabaseError(error);

  return data;
}

export async function updateDestinationStatus(
  id,
  status
) {
  await verifyAdminAccess();

  if (!["draft", "published"].includes(status)) {
    throw new Error(
      "Invalid publication status."
    );
  }

  const { data, error } = await supabase
    .from("destinations")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  handleDatabaseError(error);

  return data;
}

export async function updateDestinationFeatured(
  id,
  featured
) {
  await verifyAdminAccess();

  if (typeof featured !== "boolean") {
    throw new Error("Invalid featured value.");
  }

  const { data, error } = await supabase
    .from("destinations")
    .update({ featured })
    .eq("id", id)
    .select()
    .single();

  handleDatabaseError(error);

  return data;
}

export async function deleteDestination(id) {
  await verifyAdminAccess();

  const { data, error } = await supabase
    .from("destinations")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  handleDatabaseError(error);

  // The database record has been deleted.
  // Now attempt to clean up unused image files.

  let warning;

  try {
    const cleanup =
      await cleanupDestinationStorage(id);

    warning = cleanup.warning;
  } catch (error) {
    warning =
      `Storage cleanup requires attention: ${error.message}`;
  }

  return {
    ...data,
    warning,
  };
}
