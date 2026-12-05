import { useSearchParams } from "react-router-dom";
import { X, RotateCcw } from "lucide-react";

import DestinationsHero from
  "../components/destinations/DestinationsHero";

import DestinationFilters from
  "../components/destinations/DestinationFilters";

import DestinationToolbar from
  "../components/destinations/DestinationToolbar";

import DestinationGrid from
  "../components/destinations/DestinationGrid";

import DestinationEmptyState from
  "../components/destinations/DestinationEmptyState";

import SectionHeading from
  "../components/ui/SectionHeading";

import DataLoader from
  "../components/ui/DataLoader";

import DataError from
  "../components/ui/DataError";

import {
  useDestinations,
} from "../hooks/useDestinations";

function normalize(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[-_]+/g, " ");
}

function Destinations() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const {
    destinations,
    loading,
    error,
    retry,
  } = useDestinations();

  const search =
    searchParams.get("destination") || "";

  const category =
    searchParams.get("experience") || "all";

  const selectedDate =
    searchParams.get("date") || "";

  const sortBy =
    searchParams.get("sort") || "recommended";

  function updateFilter(key, value) {
    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      if (
        !value ||
        (key === "experience" && value === "all") ||
        (key === "sort" && value === "recommended")
      ) {
        params.delete(key);
      } else {
        params.set(key, value);
      }

      return params;
    }, { replace: true });
  }

  function resetFilters() {
    setSearchParams({}, { replace: true });
  }

  const hasActiveFilters =
    Boolean(search) ||
    category !== "all" ||
    Boolean(selectedDate) ||
    sortBy !== "recommended";

  const filteredDestinations =
    destinations.filter((destination) => {

      const searchableText = normalize(
        [
          destination.id,
          destination.name,
          destination.location,
          destination.category,
          destination.description,
          ...destination.experiences,
        ].join(" ")
      );

      const matchesSearch =
        searchableText.includes(normalize(search));

      const matchesCategory =
        category === "all" ||
        normalize(destination.category) ===
          normalize(category) ||
        destination.experiences
          .map(normalize)
          .includes(normalize(category));

      return matchesSearch && matchesCategory;
    });

  const sortedDestinations = [
    ...filteredDestinations,
  ].sort((a, b) => {
    switch (sortBy) {
      case "rating":
        return b.rating - a.rating;

      case "az":
        return a.name.localeCompare(b.name);

      case "za":
        return b.name.localeCompare(a.name);

      default:
        return (
          Number(b.featured) - Number(a.featured) ||
          b.rating - a.rating ||
          a.name.localeCompare(b.name)
        );
    }
  });

  const activeFilters = [
    {
      key: "destination",
      label: `Search: ${search}`,
      active: Boolean(search),
      reset: "",
    },
    {
      key: "experience",
      label: category,
      active: category !== "all",
      reset: "all",
    },
    {
      key: "date",
      label: `Date: ${selectedDate}`,
      active: Boolean(selectedDate),
      reset: "",
    },
    {
      key: "sort",
      label:
        sortBy === "rating"
          ? "Highest Rated"
          : sortBy === "az"
          ? "Name: A–Z"
          : "Name: Z–A",
      active: sortBy !== "recommended",
      reset: "recommended",
    },
  ];

  return (
    <>

      <DestinationsHero />

      <section className="section-padding bg-cream">

        <div className="section-container">

          <SectionHeading
            subtitle="Find Your Next Adventure"
            title="Explore Our Destinations"
            description="Discover the perfect destination for your next Sri Lankan journey."
          />

          <DestinationFilters
            search={search}
            category={category}
            onSearchChange={(value) =>
              updateFilter("destination", value)
            }
            onCategoryChange={(value) =>
              updateFilter("experience", value)
            }
          />

          {hasActiveFilters && (

            <div className="flex flex-wrap items-center gap-3 mb-6">

              <span className="text-sm font-medium text-primary">
                Active filters:
              </span>

              {activeFilters
                .filter((filter) => filter.active)
                .map((filter) => (

                  <button
                    key={filter.key}
                    type="button"
                    aria-label={`Remove ${filter.label}`}
                    onClick={() =>
                      updateFilter(
                        filter.key,
                        filter.reset
                      )
                    }
                    className="inline-flex items-center gap-2 bg-secondary/10 text-primary rounded-full px-4 py-2 text-xs max-w-full break-all"
                  >

                    {filter.label}

                    <X size={14} className="shrink-0" />

                  </button>

                ))}

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 text-secondary hover:text-primary text-xs font-semibold"
              >

                <RotateCcw size={14} />
                Clear All

              </button>

            </div>

          )}

          {selectedDate && (
            <p className="text-muted text-xs mb-5">
              Travel date is for planning purposes.
              Destination availability is not checked
              for this date.
            </p>
          )}

          {loading ? (

            <DataLoader
              message="Loading destinations..."
            />

          ) : error ? (

            <DataError
              message={error}
              onRetry={retry}
            />

          ) : (

            <>

              <DestinationToolbar
                resultCount={sortedDestinations.length}
                totalCount={destinations.length}
                sortBy={sortBy}
                onSortChange={(value) =>
                  updateFilter("sort", value)
                }
              />

              {sortedDestinations.length > 0 ? (

                <DestinationGrid
                  destinations={sortedDestinations}
                />

              ) : (

                <DestinationEmptyState
                  onReset={resetFilters}
                />

              )}

            </>

          )}

        </div>

      </section>

    </>
  );
}

export default Destinations;