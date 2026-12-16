import placeholderImage from
  "../assets/images/destination-placeholder.svg";

import { mapDestination } from
  "./destinationMapper";


// =============================================
// 01. SORT RELATED RECORDS
// =============================================

function sortRecords(records = []) {
  return [...(records ?? [])].sort(
    (a, b) =>
      (a.sort_order ?? 0) -
        (b.sort_order ?? 0) ||
      String(
        a.id ?? a.destination_id
      ).localeCompare(
        String(
          b.id ?? b.destination_id
        )
      )
  );
}


// =============================================
// 02. MAP TOUR PACKAGE
// =============================================

export function mapTourPackage(
  row,
  includeDraftDestinations = false
) {
  if (!row) {
    return null;
  }

  const days = Number(
    row.days ?? 1
  );

  const nights = Number(
    row.nights ?? 0
  );


  // Package highlights.

  const highlights = sortRecords(
    row.tour_package_highlights
  ).map(
    (item) => item.highlight
  );


  // Daily itinerary.

  const itinerary = [
    ...(row.tour_package_itinerary ?? []),
  ]
    .sort(
      (a, b) =>
        a.day_number - b.day_number
    )
    .map((item) => ({
      id: item.id,

      day: Number(
        item.day_number
      ),

      title: item.title,

      description: item.description,
    }));


  // Included services.

  const included = sortRecords(
    row.tour_package_inclusions
  ).map(
    (item) => item.service
  );


  // Excluded services.

  const excluded = sortRecords(
    row.tour_package_exclusions
  ).map(
    (item) => item.service
  );


  // Related destination records.

  const relationships = sortRecords(
    row.tour_package_destinations
  ).filter(
    (item) =>
      item.destinations &&
      (
        includeDraftDestinations ||
        item.destinations.status ===
          "published"
      )
  );


  const recommendedDestinations =
    relationships.map(
      (item) =>
        mapDestination(
          item.destinations
        )
    );


  const destinationIds =
    relationships.map(
      (item) =>
        item.destination_id
    );


  const destinationSlugs =
    recommendedDestinations.map(
      (destination) =>
        destination.id
    );


  const duration =
    `${days} ${days === 1 ? "Day" : "Days"}` +
    ` / ${nights} ${nights === 1 ? "Night" : "Nights"}`;


  // Return frontend-friendly data.

  return {
    id: row.slug,

    databaseId: row.id,

    slug: row.slug,

    title: row.title,

    category: row.category,

    description: row.description,

    overview:
      row.overview || row.description,

    price: Number(
      row.price ?? 0
    ),

    days,

    nights,

    duration,

    groupSize:
      row.group_size ||
      "Not specified",

    difficulty:
      row.difficulty ||
      "Not specified",

    bestTime:
      row.best_time ||
      "Not specified",

    locations:
      row.locations ?? [],

    image:
      row.cover_image_url ||
      placeholderImage,

    coverImageUrl:
      row.cover_image_url || null,

    coverImageStoragePath:
      row.cover_image_storage_path ||
      null,

    hasCover: Boolean(
      row.cover_image_url
    ),

    highlights,

    itinerary,

    included,

    excluded,

    destinationIds,

    recommendedDestinations,

    featured: Boolean(
      row.featured
    ),

    status: row.status,

    createdAt: row.created_at,

    updatedAt: row.updated_at,


    // Compatibility with existing
    // tour package detail components.

    details: {
      title: row.title,

      overview:
        row.overview ||
        row.description,

      days,

      nights,

      groupSize:
        row.group_size ||
        "Not specified",

      difficulty:
        row.difficulty ||
        "Not specified",

      bestTime:
        row.best_time ||
        "Not specified",

      destinations:
        destinationSlugs,

      itinerary,

      included,

      excluded,
    },
  };
}