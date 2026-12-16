
import { useState } from "react";

import {
  Database,
  CheckCircle,
  MapPin,
  Star,
  ImageOff,
} from "lucide-react";

import {
  useDestinations,
  useFeaturedDestinations,
  useDestination,
} from "../hooks/useDestinations";

import DataLoader from "../components/ui/DataLoader";
import DataError from "../components/ui/DataError";

function DatabaseTest() {
  const [selectedSlug, setSelectedSlug] =
    useState("ella");

  const {
    destinations,
    loading,
    error,
    retry,
  } = useDestinations();

  const {
    destinations: featuredDestinations,
    loading: featuredLoading,
    error: featuredError,
    retry: retryFeatured,
  } = useFeaturedDestinations();

  const {
    destination: details,
    loading: detailsLoading,
    error: detailsError,
    retry: retryDetails,
  } = useDestination(selectedSlug);

  return (
    <main className="min-h-screen bg-cream py-12">

      <div className="section-container">

        {/* Header */}

        <div className="mb-10 text-center">

          <Database
            size={48}
            className="mx-auto mb-4 text-primary"
          />

          <h1 className="section-title">
            Supabase Database Test
          </h1>

          <p className="mt-3 text-muted">
            Isle & Mist - Phase 02
          </p>

        </div>

        {/* Loading state */}

        {loading && <DataLoader />}

        {/* Error state */}

        {error && (
          <DataError
            message={error}
            onRetry={retry}
          />
        )}

        {/* Successful connection */}

        {!loading && !error && (
          <>

            <div
              className="
                mb-8 flex items-center gap-3
                rounded-xl bg-green-100
                p-5 text-green-800
              "
            >
              <CheckCircle size={24} />

              <p className="font-medium">
                Supabase connected successfully!
              </p>
            </div>

            {/* Statistics */}

            <div
              className="
                mb-10 grid gap-4
                sm:grid-cols-2
              "
            >
              <div className="rounded-xl bg-white p-6">
                <p className="text-sm text-muted">
                  Published Destinations
                </p>

                <h2
                  className="
                    mt-2 text-4xl
                    font-bold text-primary
                  "
                >
                  {destinations.length}
                </h2>
              </div>

              <div className="rounded-xl bg-white p-6">
                <p className="text-sm text-muted">
                  Featured Destinations
                </p>

                <h2
                  className="
                    mt-2 text-4xl
                    font-bold text-primary
                  "
                >
                  {featuredLoading
                    ? "..."
                    : featuredError
                    ? "Error"
                    : featuredDestinations.length}
                </h2>

                {featuredError && (
                  <button
                    type="button"
                    onClick={retryFeatured}
                    className="mt-2 text-sm underline"
                  >
                    Retry featured destinations
                  </button>
                )}
              </div>
            </div>

            {/* Destination cards */}

            <h2 className="mb-5 font-heading text-2xl text-primary">
              Published Destinations
            </h2>

            {destinations.length === 0 && (
              <p className="rounded-xl bg-white p-6 text-muted">
                No published destinations found.
              </p>
            )}

            <div
              className="
                mb-12 grid gap-6
                sm:grid-cols-2 lg:grid-cols-3
              "
            >
              {destinations.map((destination) => (
                <article
                  key={destination.id}
                  className="
                    overflow-hidden rounded-2xl
                    bg-white shadow-sm
                  "
                >
                  {destination.image ? (
                    <img
                      src={destination.image}
                      alt={destination.name}
                      className="h-52 w-full object-cover"
                    />
                  ) : (
                    <div
                      className="
                        flex h-52 items-center
                        justify-center bg-primary/10
                      "
                    >
                      <ImageOff
                        size={40}
                        className="text-muted"
                      />
                    </div>
                  )}

                  <div className="p-5">

                    <div className="mb-3 flex justify-between">

                      <span className="text-sm text-secondary">
                        {destination.category}
                      </span>

                      <span className="flex items-center gap-1">
                        <Star
                          size={16}
                          className="text-amber-500"
                        />

                        {destination.rating}
                      </span>

                    </div>

                    <h3 className="font-heading text-2xl text-primary">
                      {destination.name}
                    </h3>

                    <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                      <MapPin size={16} />
                      {destination.location}
                    </p>

                    <p className="mt-4 text-sm text-muted">
                      {destination.description}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedSlug(destination.slug)
                      }
                      className="
                        mt-5 w-full rounded-xl
                        bg-primary px-4 py-3
                        text-sm text-white
                        hover:bg-secondary
                      "
                    >
                      Test Destination Details
                    </button>

                  </div>
                </article>
              ))}
            </div>

          </>
        )}

        {/* Destination details test */}

        <section className="rounded-2xl bg-white p-6">

          <h2 className="mb-5 font-heading text-2xl text-primary">
            Destination Details Test
          </h2>

          <p className="mb-5 text-sm text-muted">
            Selected slug: {selectedSlug}
          </p>

          {detailsLoading && (
            <DataLoader message="Loading destination details..." />
          )}

          {detailsError && (
            <DataError
              message={detailsError}
              onRetry={retryDetails}
            />
          )}

          {!detailsLoading &&
            !detailsError &&
            !details && (
              <p className="text-muted">
                Destination not found or not published.
              </p>
            )}

          {!detailsLoading &&
            !detailsError &&
            details && (
              <>

                <h3 className="font-heading text-3xl text-primary">
                  {details.name}
                </h3>

                <p className="mt-3 text-muted">
                  {details.details.overview}
                </p>

                <div
                  className="
                    my-6 grid grid-cols-2
                    gap-4 lg:grid-cols-4
                  "
                >
                  {[
                    ["Images", details.gallery.length],
                    ["Attractions", details.attractions.length],
                    ["Activities", details.activities.length],
                    [
                      "Travel Tips",
                      Object.values(details.tips)
                        .flat().length,
                    ],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-xl bg-cream p-4"
                    >
                      <p className="text-sm text-muted">
                        {label}
                      </p>

                      <p className="mt-1 text-2xl font-bold text-primary">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                <h4 className="mb-3 font-semibold text-primary">
                  Attractions
                </h4>

                {details.attractions.map((attraction) => (
                  <div
                    key={attraction.id}
                    className="mb-3 rounded-lg bg-cream p-4"
                  >
                    <h5 className="font-medium text-primary">
                      {attraction.name}
                    </h5>

                    <p className="mt-1 text-sm text-muted">
                      {attraction.description}
                    </p>
                  </div>
                ))}

                <h4 className="mb-3 mt-6 font-semibold text-primary">
                  Activities
                </h4>

                {details.activities.map((activity, index) => (
                  <p
                    key={`${activity}-${index}`}
                    className="mb-2 rounded-lg bg-cream p-3 text-sm"
                  >
                    {activity}
                  </p>
                ))}

                <h4 className="mb-3 mt-6 font-semibold text-primary">
                  Travel Tips
                </h4>

                {Object.entries(details.tips).map(
                  ([category, tips]) => (
                    <div key={category} className="mb-4">

                      <h5 className="mb-2 font-medium capitalize text-primary">
                        {category}
                      </h5>

                      {tips.map((tip, index) => (
                        <p
                          key={`${tip}-${index}`}
                          className="mb-2 rounded-lg bg-cream p-3 text-sm"
                        >
                          {tip}
                        </p>
                      ))}

                    </div>
                  )
                )}

              </>
            )}

        </section>

      </div>

    </main>
  );
}

export default DatabaseTest;
