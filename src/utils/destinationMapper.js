import placeholderImage from
  "../assets/images/destination-placeholder.svg";

function sortRecords(records = []) {
  return [...(records ?? [])].sort(
    (a, b) =>
      (a.sort_order ?? 0) -
        (b.sort_order ?? 0) ||
      String(a.id).localeCompare(String(b.id))
  );
}

// Map database records to React components.

export function mapDestination(row) {
  return {
    id: row.slug,

    databaseId: row.id,

    slug: row.slug,

    name: row.name,

    location: row.location,

    category: row.category,

    description: row.description,

    image:
      row.cover_image_url || placeholderImage,

    hasCover: Boolean(row.cover_image_url),

    rating: Number(row.rating ?? 0),

    experiences: row.experiences ?? [],

    featured: Boolean(row.featured),

    status: row.status,

    createdAt: row.created_at,

    updatedAt: row.updated_at,
  };
}

// Map complete destination information.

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

    interest: activity.interest || "",

    description: activity.description || "",
  }));

  const tips = {
    packing: [],
    safety: [],
    etiquette: [],
    advice: [],
  };

  for (const item of sortRecords(
    row.destination_tips
  )) {
    if (
      Object.prototype.hasOwnProperty.call(
        tips,
        item.category
      )
    ) {
      tips[item.category].push(item.tip);
    }
  }

  return {
    ...destination,

    details: {
      overview:
        row.overview || row.description,

      bestTime:
        row.best_time || "Not specified",

      suggestedStay:
        row.suggested_stay || "Not specified",

      climate:
        row.climate || "Not specified",

      destinationType:
        row.destination_type || row.category,

      transport:
        row.transport || "Not specified",

      budget:
        row.budget || "Not specified",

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