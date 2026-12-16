const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const SLUG_PATTERN =
  /^[a-z0-9]+(-[a-z0-9]+)*$/;

function cleanText(value) {
  return String(value ?? "").trim();
}

// Generate a URL-friendly experience slug.

export function generateExperienceSlug(value) {
  return cleanText(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 120)
    .replace(/^-+|-+$/g, "");
}

// Convert textarea content into a clean array.

function normalizeList(value) {
  const items = Array.isArray(value)
    ? value
    : String(value ?? "").split(/\r?\n/);

  const uniqueItems = new Map();

  for (const item of items) {
    const text = cleanText(item);

    if (!text) continue;

    const key = text.toLowerCase();

    if (!uniqueItems.has(key)) {
      uniqueItems.set(key, text);
    }
  }

  return [...uniqueItems.values()];
}

function validateLength(
  value,
  label,
  minimum,
  maximum
) {
  const length = [...value].length;

  if (length < minimum) {
    throw new Error(
      `${label} must contain at least ${minimum} characters.`
    );
  }

  if (length > maximum) {
    throw new Error(
      `${label} must not exceed ${maximum} characters.`
    );
  }
}

// Validate and normalize the administrator form.

export function normalizeExperienceForm(values) {
  const title = cleanText(values.title);

  const slug = cleanText(values.slug);

  if (slug === "all") {
    throw new Error(
      'The slug "all" is reserved. Please choose another slug.'
    );
  }

  const subtitle = cleanText(values.subtitle);

  const description = cleanText(
    values.description
  );

  const overview = cleanText(values.overview);

  const duration = cleanText(values.duration);

  const bestTime = cleanText(values.best_time);

  const difficulty = cleanText(
    values.difficulty
  );

  const status = values.status || "draft";

  const activities = normalizeList(
    values.activities
  );

  const tips = normalizeList(values.tips);

  const destinationIds = [
    ...new Set(
      (values.destinationIds ?? []).map(
        (id) => cleanText(id).toLowerCase()
      )
    ),
  ];

  // Validate basic information.

  validateLength(title, "Title", 2, 120);

  if (
    !SLUG_PATTERN.test(slug) ||
    slug.length > 120
  ) {
    throw new Error(
      "Slug must contain lowercase letters, numbers and single hyphens."
    );
  }

  validateLength(
    subtitle,
    "Subtitle",
    0,
    200
  );

  validateLength(
    description,
    "Description",
    20,
    500
  );

  validateLength(
    overview,
    "Overview",
    0,
    5000
  );

  // Validate travel information.

  validateLength(
    duration,
    "Duration",
    0,
    200
  );

  validateLength(
    bestTime,
    "Best time",
    0,
    200
  );

  validateLength(
    difficulty,
    "Difficulty",
    0,
    200
  );

  // Validate activities.

  if (activities.length > 30) {
    throw new Error(
      "A maximum of 30 activities is allowed."
    );
  }

  for (const activity of activities) {
    validateLength(
      activity,
      "Activity",
      1,
      200
    );
  }

  // Validate travel tips.

  if (tips.length > 30) {
    throw new Error(
      "A maximum of 30 travel tips is allowed."
    );
  }

  for (const tip of tips) {
    validateLength(
      tip,
      "Travel tip",
      1,
      500
    );
  }

  // Validate destination relationships.

  if (
    destinationIds.some(
      (id) => !UUID_PATTERN.test(id)
    )
  ) {
    throw new Error(
      "One or more destination IDs are invalid."
    );
  }

  // Validate publication status.

  if (!["draft", "published"].includes(status)) {
    throw new Error(
      "Invalid publication status."
    );
  }

  // Return normalized database values.

  return {
    values: {
      title,
      slug,
      subtitle,
      description,
      overview,
      duration,

      best_time: bestTime,

      difficulty,

      featured: values.featured === true,

      status,
    },

    activities,

    tips,

    destinationIds,
  };
}