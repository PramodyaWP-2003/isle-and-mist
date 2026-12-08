import tourPackages from "../data/tourPackages";

import tourPackageDetails from
  "../data/tourPackageDetails";

import {
  defaultPreferences,
} from "../data/plannerData";

import { getToday } from "./tripGenerator";

import { getTripById } from "./tripStorage";


// =============================================
// 01. NORMALIZE URL VALUES
// =============================================

function normalize(value) {

  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");
}


// =============================================
// 02. PLANNER INITIAL STATE
// =============================================

export function getPlannerInitialState(

  params,

  destinations = [],

  experiences = []

) {

  const savedTripId =
    params.get("trip");

  const savedTrip = savedTripId

    ? getTripById(savedTripId)

    : null;


  // Available published destinations.

  const availableIds = new Set(

    destinations.map(
      (item) => item.id
    )
  );


  // Available published experiences.

  const availableExperienceIds = new Set(

    experiences.map(
      (item) => item.id
    )
  );


  // ===========================================
  // 03. LOAD EXISTING SAVED TRIP
  // ===========================================

  if (savedTrip) {

    return {

      selectedDestinations:

        (savedTrip.selectedDestinations || [])
          .filter(
            (id) => availableIds.has(id)
          ),

      selectedInterests:

        (savedTrip.selectedInterests || [])
          .filter(
            (id) =>
              availableExperienceIds.has(id)
          ),

      preferences:

        savedTrip.preferences,

      packageId:

        savedTrip.packageId || "",

      editingId:

        savedTrip.id,

      generatedTrip:

        savedTrip,

      currentStep:

        params.get("mode") === "edit"
          ? 1
          : 4,
    };
  }


  // ===========================================
  // 04. READ URL PARAMETERS
  // ===========================================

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


  // ===========================================
  // 05. TOUR PACKAGE INTEGRATION
  // ===========================================

  const selectedPackage =
    tourPackages.find(

      (item) =>
        item.id === requestedPackageId
    );

  const packageDetails =
    selectedPackage

      ? tourPackageDetails[selectedPackage.id]

      : null;


  // ===========================================
  // 06. INITIAL SELECTIONS
  // ===========================================

  const selectedDestinations = new Set();

  const selectedInterests = new Set();

  const preferences = {

    ...defaultPreferences,
  };


  // ===========================================
  // 07. PACKAGE DESTINATIONS
  // ===========================================

  if (selectedPackage && packageDetails) {

    const packageDestinations =

      selectedPackage.id === "misty-highlands"

        ? [
            "kandy",
            "nuwara-eliya",
            "ella",
          ]

        : packageDetails.destinations;

    packageDestinations.forEach((id) => {

      if (availableIds.has(id)) {

        selectedDestinations.add(id);
      }
    });

    preferences.name =

      `${selectedPackage.title} Trip`;

    preferences.duration =

      packageDetails.days;
  }


  // ===========================================
  // 08. EXPLICIT DESTINATION
  // ===========================================

  if (availableIds.has(destinationId)) {

    selectedDestinations.add(destinationId);
  }


  // ===========================================
  // 09. DYNAMIC EXPERIENCE INTEGRATION
  // ===========================================

  const selectedExperience =
    experiences.find(

      (item) =>
        item.id === experienceId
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

        .filter(
          (id) => availableIds.has(id)
        )

        .slice(0, 14)

        .forEach((id) => {

          selectedDestinations.add(id);
        });


      // Fallback to existing destination
      // categories and experience tags.

      if (!selectedDestinations.size) {

        destinations

          .filter((item) =>

            normalize(item.category) ===
              experienceId ||

            (item.experiences || [])

              .map(normalize)

              .includes(experienceId)
          )

          .slice(0, 5)

          .forEach((item) => {

            selectedDestinations.add(
              item.id
            );
          });
      }
    }
  }


  // ===========================================
  // 10. TRAVEL DATE
  // ===========================================

  const date =
    params.get("date") || "";

  if (

    /^\d{4}-\d{2}-\d{2}$/.test(date) &&

    date >= getToday() &&

    !Number.isNaN(

      new Date(
        `${date}T12:00:00`
      ).getTime()
    )
  ) {

    preferences.date = date;
  }


  // ===========================================
  // 11. NUMBER OF TRAVELERS
  // ===========================================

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


  // ===========================================
  // 12. TRIP DURATION
  // ===========================================

  preferences.duration = Math.max(

    preferences.duration,

    selectedDestinations.size
  );


  // ===========================================
  // 13. RETURN INITIAL STATE
  // ===========================================

  return {

    selectedDestinations:

      [...selectedDestinations],

    selectedInterests:

      [...selectedInterests],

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