
import staticDestinations from "../data/destinations";

function sortRecords(records = []) {
  return [...(records ?? [])].sort(
    (a, b) =>
      (a.sort_order ?? 0) -
      (b.sort_order ?? 0)
  );
}

// Convert a database destination
// into the existing React data format

export function mapDestination(row) {
  const staticDestination =
    staticDestinations.find(
      (destination) =>
        destination.id === row.slug
    );

  return {
    id: row.slug,

    databaseId: row.id,

    slug: row.slug,

    name: row.name,

    location: row.location,

    category: row.category,

    description: row.description,

    image:
      row.cover_image_url ||
      staticDestination?.image ||
      "",

    rating: Number(row.rating ?? 0),

    experiences: row.experiences ?? [],

    featured: row.featured ?? false,

    status: row.status,

    createdAt: row.created_at,

    updatedAt: row.updated_at,
  };
}

// Convert complete destination details

export function mapDestinationDetails(row) {
  const destination = mapDestination(row);

  const gallery = sortRecords(
    row.destination_images
  ).map((image) => ({
    id: image.id,
    src: image.image_url,
    alt: image.alt_text || row.name,
    storagePath: image.storage_path,
  }));

  const attractions = sortRecords(
    row.destination_attractions
  ).map((attraction) => ({
    id: attraction.id,
    name: attraction.name,
    category: attraction.category || "",
    description: attraction.description || "",
  }));

  const activityRecords = sortRecords(
    row.destination_activities
  ).map((activity) => ({
    id: activity.id,
    name: activity.name,
    interest: activity.interest,
    description: activity.description || "",
  }));

  const tips = {
    packing: [],
    safety: [],
    etiquette: [],
    advice: [],
  };

  sortRecords(row.destination_tips).forEach(
    (item) => {
      if (
        Object.prototype.hasOwnProperty.call(
          tips,
          item.category
        )
      ) {
        tips[item.category].push(item.tip);
      }
    }
  );

  return {
    ...destination,

    details: {
      overview: row.overview || row.description,
      bestTime: row.best_time || "",
      suggestedStay: row.suggested_stay || "",
      climate: row.climate || "",
      destinationType: row.destination_type || "",
      transport: row.transport || "",
      budget: row.budget || "",
      perfectFor: row.perfect_for ?? [],
    },

    gallery,

    attractions,

    activities: activityRecords.map(
      (activity) => activity.name
    ),

    activityRecords,

    tips,
  };
}
