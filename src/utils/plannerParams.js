import {
  defaultPreferences,
} from "../data/plannerData";

import { getToday } from "./tripGenerator";


function normalize(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");
}

export function getPlannerInitialState(
  params,
  destinations = [],
  experiences = [],
  tourPackages = [],
  savedTrips = []
) {
  const savedTripId = params.get("trip");

  const savedTrip = savedTripId
    ? savedTrips.find(
      (trip) => trip.id === savedTripId
     )
    : null;

  const availableIds = new Set(
    destinations.map((item) => item.id)
  );

  const availableExperienceIds = new Set(
    experiences.map((item) => item.id)
  );

  const availablePackageIds = new Set(
    tourPackages.map((item) => item.id)
  );

  // Load an existing saved trip.

  if (savedTrip) {
    return {
      selectedDestinations:
        (savedTrip.selectedDestinations || [])
          .filter((id) => availableIds.has(id)),

      selectedInterests:
        (savedTrip.selectedInterests || [])
          .filter((id) =>
            availableExperienceIds.has(id)
          ),

      preferences: savedTrip.preferences,

      packageId: availablePackageIds.has(
        savedTrip.packageId
      )
        ? savedTrip.packageId
        : "",

      editingId: savedTrip.id,

      generatedTrip: savedTrip,

      currentStep:
        params.get("mode") === "edit" ? 1 : 4,
    };
  }

  // Read URL parameters.

  const destinationId = normalize(
    params.get("destination")
  );

  const experienceId = normalize(
    params.get("experience") ||
      params.get("interest")
  );

  const requestedPackageId = normalize(
    params.get("package")
  );

  // Find the published tour package.

  const selectedPackage = tourPackages.find(
    (item) => item.id === requestedPackageId
  );

  const packageDetails =
    selectedPackage?.details;

  const selectedDestinations = new Set();

  const selectedInterests = new Set();

  const preferences = {
    ...defaultPreferences,
  };

  // Dynamic tour package integration.

  if (selectedPackage && packageDetails) {
    let packageDestinations =
      packageDetails.destinations || [];

    // Preserve the original highlands route
    // when its original destinations are present.

    if (
      selectedPackage.id === "misty-highlands"
    ) {
      const preferredOrder = [
        "kandy",
        "nuwara-eliya",
        "ella",
      ];

      packageDestinations = [
        ...preferredOrder.filter((id) =>
          packageDestinations.includes(id)
        ),

        ...packageDestinations.filter(
          (id) => !preferredOrder.includes(id)
        ),
      ];
    }

    packageDestinations
      .filter((id) => availableIds.has(id))
      .slice(0, 14)
      .forEach((id) => {
        selectedDestinations.add(id);
      });

    preferences.name =
      `${selectedPackage.title} Trip`;

    preferences.duration =
      packageDetails.days;
  }

  // Explicit destination parameter.

  if (
    availableIds.has(destinationId) &&
    selectedDestinations.size < 14
  ) {
    selectedDestinations.add(destinationId);
  }

  // Dynamic experience integration.

  const selectedExperience = experiences.find(
    (item) => item.id === experienceId
  );

  if (selectedExperience) {
    selectedInterests.add(
      selectedExperience.id
    );

    if (!selectedDestinations.size) {
      const suggestedDestinations =
        selectedExperience
          .recommendedDestinations
          ?.map((item) => item.id) ||
        selectedExperience
          .details
          ?.destinations ||
        [];

      suggestedDestinations
        .filter((id) => availableIds.has(id))
        .slice(0, 14)
        .forEach((id) => {
          selectedDestinations.add(id);
        });

      if (!selectedDestinations.size) {
        destinations
          .filter(
            (item) =>
              normalize(item.category) ===
                experienceId ||
              (item.experiences || [])
                .map(normalize)
                .includes(experienceId)
          )
          .slice(0, 5)
          .forEach((item) => {
            selectedDestinations.add(item.id);
          });
      }
    }
  }

  // Travel date.

  const date = params.get("date") || "";

  if (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    date >= getToday() &&
    !Number.isNaN(
      new Date(`${date}T12:00:00`).getTime()
    )
  ) {
    preferences.date = date;
  }

  // Number of travelers.

  const travelers = Number(
    params.get("travelers")
  );

  if (
    Number.isInteger(travelers) &&
    travelers >= 1 &&
    travelers <= 12
  ) {
    preferences.travelers = travelers;
  }

  // Ensure sufficient trip duration.

  preferences.duration = Math.max(
    preferences.duration,
    selectedDestinations.size
  );

  return {
    selectedDestinations: [
      ...selectedDestinations,
    ],

    selectedInterests: [
      ...selectedInterests,
    ],

    preferences,

    packageId:
      selectedPackage && packageDetails
        ? selectedPackage.id
        : "",

    editingId: null,

    generatedTrip: null,

    currentStep: 1,
  };
}