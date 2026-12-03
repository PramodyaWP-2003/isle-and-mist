
import { supabase } from "../lib/supabaseClient";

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

async function getDestinationCount(filters = {}) {
  let query = supabase
    .from("destinations")
    .select("id", {
      count: "exact",
      head: true,
    });

  if (filters.status) {
    query = query.eq(
      "status",
      filters.status
    );
  }

  if (typeof filters.featured === "boolean") {
    query = query.eq(
      "featured",
      filters.featured
    );
  }

  const { count, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}

async function getRecentDestinations(limit = 5) {
  const { data, error } = await supabase
    .from("destinations")
    .select(`
      id,
      name,
      slug,
      location,
      category,
      status,
      featured,
      cover_image_url,
      created_at,
      updated_at
    `)
    .order("updated_at", {
      ascending: false,
    })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function getAdminDashboardData() {
  await verifyAdminAccess();

  const [
    total,
    published,
    drafts,
    featured,
    recentDestinations,
  ] = await Promise.all([

    getDestinationCount(),

    getDestinationCount({
      status: "published",
    }),

    getDestinationCount({
      status: "draft",
    }),

    getDestinationCount({
      featured: true,
      status: "published",
    }),

    getRecentDestinations(),

  ]);

  return {
    stats: {
      total,
      published,
      drafts,
      featured,
    },

    recentDestinations,

    updatedAt: new Date().toISOString(),
  };
}
