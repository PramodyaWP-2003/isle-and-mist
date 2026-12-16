import placeholderImage from
  "../assets/images/destination-placeholder.svg";

import { mapDestination } from "./destinationMapper";

function sortRecords(records = []) {
  return [...(records ?? [])].sort(
    (a, b) =>
      (a.sort_order ?? 0) -
        (b.sort_order ?? 0) ||
      String(a.id ?? a.destination_id).localeCompare(
        String(b.id ?? b.destination_id)
      )
  );
}

// Convert database records into React-friendly objects.

export function mapExperience(
  row,
  includeDraftDestinations = false
) {
  const activities = sortRecords(
    row.experience_activities
  ).map((item) => item.name);

  const tips = sortRecords(
    row.experience_tips
  ).map((item) => item.tip);

  const relationships = sortRecords(
    row.experience_destinations
  );

  const visibleRelationships =
    relationships.filter(
      (item) =>
        item.destinations &&
        (
          includeDraftDestinations ||
          item.destinations.status === "published"
        )
    );

  const recommendedDestinations =
    visibleRelationships.map((item) =>
      mapDestination(item.destinations)
    );

  const destinationIds =
    visibleRelationships.map(
      (item) => item.destination_id
    );

  return {
    id: row.slug,

    databaseId: row.id,

    slug: row.slug,

    title: row.title,

    subtitle: row.subtitle || "",

    description: row.description,

    image:
      row.cover_image_url || placeholderImage,

    coverImageUrl:
      row.cover_image_url || null,

    coverImageStoragePath:
      row.cover_image_storage_path || null,

    hasCover: Boolean(row.cover_image_url),

    featured: Boolean(row.featured),

    status: row.status,

    createdAt: row.created_at,

    updatedAt: row.updated_at,

    destinationIds,

    recommendedDestinations,

    details: {
      title: row.title,

      overview:
        row.overview || row.description,

      duration:
        row.duration || "Not specified",

      bestTime:
        row.best_time || "Not specified",

      difficulty:
        row.difficulty || "Not specified",

      activities,

      tips,

      destinations:
        recommendedDestinations.map(
          (destination) => destination.id
        ),
    },
  };
}