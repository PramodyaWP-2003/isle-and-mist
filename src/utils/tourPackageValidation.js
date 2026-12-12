const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;


// =============================================
// 01. GENERATE PACKAGE SLUG
// =============================================

export function generateTourPackageSlug(value) {
  return String(value ?? "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 120)
    .replace(/^-+|-+$/g, "");
}


// =============================================
// 02. NORMALIZE TEXT
// =============================================

function normalizeText(value) {
  return String(value ?? "").trim();
}


// =============================================
// 03. VALIDATE TEXT LENGTH
// =============================================

function validateText(
  value,
  label,
  min,
  max
) {
  const text = normalizeText(value);

  if (
    text.length < min ||
    text.length > max
  ) {
    throw new Error(
      `${label} must contain between ${min} and ${max} characters.`
    );
  }

  return text;
}


// =============================================
// 04. NORMALIZE TEXT LISTS
// =============================================

function normalizeList(
  value,
  label,
  maxLength,
  maxItems = 30
) {
  const items = Array.isArray(value)
    ? value
    : String(value ?? "").split(/\r?\n/);

  const result = [];

  const seen = new Set();

  for (const item of items) {
    const text = normalizeText(item);

    if (!text) continue;

    if (text.length > maxLength) {
      throw new Error(
        `${label} must not exceed ${maxLength} characters per item.`
      );
    }

    const key = text.toLowerCase();

    if (!seen.has(key)) {
      seen.add(key);

      result.push(text);
    }
  }

  if (result.length > maxItems) {
    throw new Error(
      `A package can contain a maximum of ${maxItems} ${label.toLowerCase()}.`
    );
  }

  return result;
}


// =============================================
// 05. NORMALIZE DESTINATION IDS
// =============================================

function normalizeDestinationIds(value) {
  if (value == null) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw new Error(
      "Related destinations must be an array."
    );
  }

  const ids = [
    ...new Set(
      value.map((id) =>
        normalizeText(id).toLowerCase()
      )
    ),
  ];

  if (
    ids.some(
      (id) => !UUID_PATTERN.test(id)
    )
  ) {
    throw new Error(
      "One or more destination IDs are invalid."
    );
  }

  if (ids.length > 30) {
    throw new Error(
      "A package can contain a maximum of 30 related destinations."
    );
  }

  return ids;
}


// =============================================
// 06. NORMALIZE ITINERARY
// =============================================

function normalizeItinerary(
  value,
  days,
  status
) {
  if (value == null) {
    value = [];
  }

  if (!Array.isArray(value)) {
    throw new Error(
      "Itinerary must be an array."
    );
  }

  const itinerary = [];

  const usedDays = new Set();

  for (const item of value) {
    if (
      !item ||
      typeof item !== "object"
    ) {
      throw new Error(
        "Invalid itinerary record."
      );
    }

    const title = normalizeText(
      item.title
    );

    const description = normalizeText(
      item.description
    );

    // Ignore completely empty itinerary rows.

    if (!title && !description) {
      continue;
    }

    const day = Number(
      item.day ?? item.day_number
    );

    if (
      !Number.isInteger(day) ||
      day < 1 ||
      day > days
    ) {
      throw new Error(
        `Itinerary day must be between 1 and ${days}.`
      );
    }

    if (usedDays.has(day)) {
      throw new Error(
        `Itinerary day ${day} is duplicated.`
      );
    }

    usedDays.add(day);

    itinerary.push({
      day,

      title: validateText(
        title,
        `Day ${day} title`,
        2,
        150
      ),

      description: validateText(
        description,
        `Day ${day} description`,
        10,
        2000
      ),
    });
  }

  itinerary.sort(
    (a, b) => a.day - b.day
  );

  if (
    status === "published" &&
    itinerary.length !== days
  ) {
    throw new Error(
      "Published packages require a complete daily itinerary."
    );
  }

  return itinerary;
}


// =============================================
// 07. NORMALIZE PACKAGE PRICE
// =============================================

function normalizePrice(value) {
  const text = normalizeText(value);

  if (
    !text ||
    !/^\d+(\.\d{1,2})?$/.test(text)
  ) {
    throw new Error(
      "Enter a valid price with a maximum of two decimal places."
    );
  }

  const price = Number(text);

  if (
    !Number.isFinite(price) ||
    price < 0 ||
    price > 100000
  ) {
    throw new Error(
      "Package price must be between $0 and $100,000."
    );
  }

  return price;
}


// =============================================
// 08. MAIN FORM VALIDATION
// =============================================

export function normalizeTourPackageForm(
  formValues
) {
  if (
    !formValues ||
    typeof formValues !== "object"
  ) {
    throw new Error(
      "Invalid tour package information."
    );
  }

  const title = validateText(
    formValues.title,
    "Package title",
    2,
    120
  );

  const slug = normalizeText(
    formValues.slug
  );

  if (
    !SLUG_PATTERN.test(slug) ||
    slug.length > 120
  ) {
    throw new Error(
      "Enter a valid package slug using lowercase letters, numbers and hyphens."
    );
  }

  if (slug === "all") {
    throw new Error(
      'The slug "all" is reserved.'
    );
  }

  const category = validateText(
    formValues.category,
    "Category",
    2,
    100
  );

  const description = validateText(
    formValues.description,
    "Description",
    20,
    500
  );

  const overview = validateText(
    formValues.overview,
    "Overview",
    0,
    5000
  );

  const price = normalizePrice(
    formValues.price
  );

  const days = Number(
    formValues.days
  );

  if (
    !Number.isInteger(days) ||
    days < 1 ||
    days > 14
  ) {
    throw new Error(
      "Package duration must be between 1 and 14 days."
    );
  }

  // Nights are automatically calculated.

  const nights = days - 1;

  const status =
    formValues.status || "draft";

  if (
    !["draft", "published"].includes(
      status
    )
  ) {
    throw new Error(
      "Invalid publication status."
    );
  }

  const locations = normalizeList(
    formValues.locations,
    "Locations",
    150
  );

  const highlights = normalizeList(
    formValues.highlights,
    "Highlights",
    200
  );

  const inclusions = normalizeList(
    formValues.inclusions,
    "Inclusions",
    300
  );

  const exclusions = normalizeList(
    formValues.exclusions,
    "Exclusions",
    300
  );

  const destinationIds =
    normalizeDestinationIds(
      formValues.destinationIds
    );

  const itinerary =
    normalizeItinerary(
      formValues.itinerary,
      days,
      status
    );

  if (status === "published") {
    if (highlights.length === 0) {
      throw new Error(
        "Published packages require at least one highlight."
      );
    }

    if (locations.length === 0) {
      throw new Error(
        "Published packages require at least one display location."
      );
    }

    if (destinationIds.length === 0) {
      throw new Error(
        "Published packages require at least one related destination."
      );
    }
  }

  return {
    values: {
      title,

      slug,

      category,

      description,

      overview,

      price,

      days,

      nights,

      group_size: validateText(
        formValues.group_size,
        "Group size",
        0,
        100
      ),

      difficulty: validateText(
        formValues.difficulty,
        "Difficulty",
        0,
        100
      ),

      best_time: validateText(
        formValues.best_time,
        "Best time",
        0,
        200
      ),

      locations,

      featured:
        formValues.featured === true,

      status,
    },

    highlights,

    itinerary,

    inclusions,

    exclusions,

    destinationIds,
  };
}