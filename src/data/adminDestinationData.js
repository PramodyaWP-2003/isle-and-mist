
export const destinationCategories = [
  "Nature",
  "Beach",
  "Culture",
  "Wildlife",
  "Adventure",
];

export const destinationExperienceOptions = [
  "Nature",
  "Beach",
  "Culture",
  "Wildlife",
  "Adventure",
  "Food",
];

export const destinationStatusOptions = [
  {
    label: "Draft",
    value: "draft",
  },
  {
    label: "Published",
    value: "published",
  },
];

export const initialDestinationForm = {
  name: "",
  slug: "",
  location: "",
  category: "Nature",
  description: "",
  overview: "",
  cover_image_url: "",
  rating: "0",
  experiences: [],
  best_time: "",
  suggested_stay: "",
  climate: "",
  destination_type: "",
  transport: "",
  budget: "",
  perfect_for: "",
  featured: false,
  status: "draft",
};

export function mapDestinationToForm(destination) {
  return {
    name: destination.name ?? "",
    slug: destination.slug ?? "",
    location: destination.location ?? "",
    category: destination.category ?? "Nature",
    description: destination.description ?? "",
    overview: destination.overview ?? "",
    cover_image_url: destination.cover_image_url ?? "",
    rating: String(destination.rating ?? 0),
    experiences: destination.experiences ?? [],
    best_time: destination.best_time ?? "",
    suggested_stay: destination.suggested_stay ?? "",
    climate: destination.climate ?? "",
    destination_type: destination.destination_type ?? "",
    transport: destination.transport ?? "",
    budget: destination.budget ?? "",
    perfect_for: (destination.perfect_for ?? []).join(", "),
    featured: destination.featured ?? false,
    status: destination.status ?? "draft",
  };
}
