
import {
  destinationCategories,
  destinationExperienceOptions,
} from "../data/adminDestinationData";

export function generateDestinationSlug(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function validateDestinationForm(values) {
  const errors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Enter a valid destination name.";
  } else if (values.name.length > 100) {
    errors.name = "Name cannot exceed 100 characters.";
  }

  if (
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(values.slug)
  ) {
    errors.slug =
      "Use lowercase letters, numbers and hyphens.";
  } else if (values.slug.length > 120) {
    errors.slug = "Slug cannot exceed 120 characters.";
  }

  if (!values.location.trim()) {
    errors.location = "Location is required.";
  } else if (values.location.length > 150) {
    errors.location =
      "Location cannot exceed 150 characters.";
  }

  if (!destinationCategories.includes(values.category)) {
    errors.category = "Select a valid category.";
  }

  if (values.description.trim().length < 20) {
    errors.description =
      "Description must contain at least 20 characters.";
  } else if (values.description.length > 500) {
    errors.description =
      "Description cannot exceed 500 characters.";
  }

  if (values.overview.length > 5000) {
    errors.overview =
      "Overview cannot exceed 5000 characters.";
  }

  const rating = Number(values.rating);

  if (
    values.rating.trim() === "" ||
    !Number.isFinite(rating) ||
    rating < 0 ||
    rating > 5
  ) {
    errors.rating = "Rating must be between 0 and 5.";
  } else if (
    Math.abs(rating * 10 - Math.round(rating * 10)) >
    0.000001
  ) {
    errors.rating = "Use a maximum of one decimal place.";
  }

  if (values.cover_image_url.trim()) {
    try {
      const url = new URL(values.cover_image_url.trim());

      if (url.protocol !== "https:") {
        errors.cover_image_url =
          "Please use a valid HTTPS image URL.";
      }
    } catch {
      errors.cover_image_url =
        "Please enter a valid image URL.";
    }
  }

  if (
    !Array.isArray(values.experiences) ||
    values.experiences.some(
      (item) => !destinationExperienceOptions.includes(item)
    )
  ) {
    errors.experiences = "Select valid experiences.";
  }

  if (!["draft", "published"].includes(values.status)) {
    errors.status = "Select a valid publication status.";
  }

  return errors;
}

export function normalizeDestinationForm(values) {
  return {
    name: values.name.trim(),
    slug: values.slug.trim(),
    location: values.location.trim(),
    category: values.category,
    description: values.description.trim(),
    overview: values.overview.trim(),
    cover_image_url: values.cover_image_url.trim(),
    rating: Number(values.rating),
    experiences: [...new Set(values.experiences)],
    best_time: values.best_time.trim(),
    suggested_stay: values.suggested_stay.trim(),
    climate: values.climate.trim(),
    destination_type: values.destination_type.trim(),
    transport: values.transport.trim(),
    budget: values.budget.trim(),
    perfect_for: [
      ...new Set(
        values.perfect_for
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ],
    featured: Boolean(values.featured),
    status: values.status,
  };
}
