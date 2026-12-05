import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

import DestinationCard from "../ui/DestinationCard";
import DataLoader from "../ui/DataLoader";
import DataError from "../ui/DataError";

import useFavorites from "../../hooks/useFavorites";

import {
  useDestinations,
} from "../../hooks/useDestinations";

function DashboardFavorites() {
  const { favorites } = useFavorites();

  const {
    destinations,
    loading,
    error,
    retry,
  } = useDestinations();

  const favoriteDestinations =
    destinations.filter((destination) =>
      favorites.includes(destination.id)
    );

  const unavailableCount =
    favorites.length -
    favoriteDestinations.length;

  return (
    <section>

      <div className="mb-8">

        <h2 className="font-heading text-3xl text-primary font-semibold">
          My Favorite Destinations
        </h2>

        <p className="text-muted text-sm mt-2">
          Keep your favorite Sri Lankan destinations
          together in one place.
        </p>

      </div>

      {loading ? (

        <DataLoader
          message="Loading your favorites..."
        />

      ) : error ? (

        <DataError
          message={error}
          onRetry={retry}
        />

      ) : (

        <>

          {unavailableCount > 0 && (
            <p className="bg-amber-50 text-amber-800 rounded-xl p-4 mb-5 text-sm">
              {unavailableCount} saved destination(s)
              are currently unavailable.
            </p>
          )}

          {favoriteDestinations.length ? (

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">

              {favoriteDestinations.map(
                (destination) => (
                  <DestinationCard
                    key={destination.id}
                    destination={destination}
                  />
                )
              )}

            </div>

          ) : (

            <div className="bg-white border border-primary/10 rounded-2xl text-center py-14 px-6">

              <Heart
                size={44}
                className="mx-auto text-secondary mb-5"
              />

              <h3 className="font-heading text-2xl text-primary">
                No available favorites yet
              </h3>

              <p className="text-muted text-sm mt-3 mb-6">
                Explore destinations and save
                the places you love.
              </p>

              <Link
                to="/destinations"
                className="inline-flex bg-primary text-white rounded-full px-6 py-3 text-sm font-medium hover:bg-secondary"
              >
                Explore Destinations
              </Link>

            </div>

          )}

        </>

      )}

    </section>
  );
}

export default DashboardFavorites;