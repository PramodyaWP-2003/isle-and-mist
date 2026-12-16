import { Link, useParams } from "react-router-dom";

import {
  MapPinOff,
  ArrowLeft,
} from "lucide-react";

import DestinationDetailsHero from
  "../components/destinations/DestinationDetailsHero";

import DestinationOverview from
  "../components/destinations/DestinationOverview";

import DestinationGallery from
  "../components/destinations/DestinationGallery";

import DestinationAttractions from
  "../components/destinations/DestinationAttractions";

import DestinationActivities from
  "../components/destinations/DestinationActivities";

import DestinationTravelTips from
  "../components/destinations/DestinationTravelTips";

import DestinationTripCTA from
  "../components/destinations/DestinationTripCTA";

import RelatedDestinations from
  "../components/destinations/RelatedDestinations";

import DataLoader from "../components/ui/DataLoader";
import DataError from "../components/ui/DataError";

import {
  useDestination,
} from "../hooks/useDestinations";

function DestinationDetails() {
  const { id } = useParams();

  const {
    destination,
    loading,
    error,
    retry,
  } = useDestination(id);

  if (loading) {
    return (
      <section className="section-padding bg-cream min-h-[60vh]">

        <div className="section-container">

          <DataLoader
            message="Loading destination details..."
          />

        </div>

      </section>
    );
  }

  if (error) {
    return (
      <section className="section-padding bg-cream min-h-[60vh]">

        <div className="section-container">

          <DataError
            message={error}
            onRetry={retry}
          />

        </div>

      </section>
    );
  }

  if (!destination) {
    return (
      <section className="section-padding bg-cream min-h-[60vh] flex items-center">

        <div className="section-container text-center">

          <div className="w-20 h-20 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-6">

            <MapPinOff
              size={36}
              className="text-secondary"
            />

          </div>

          <h1 className="font-heading text-4xl font-semibold text-primary mb-4">
            Destination Not Found
          </h1>

          <p className="text-muted mb-8">
            This destination is currently unavailable
            or could not be found.
          </p>

          <Link
            to="/destinations"
            className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-full hover:bg-secondary transition-colors"
          >

            <ArrowLeft size={18} />
            Back to Destinations

          </Link>

        </div>

      </section>
    );
  }

  return (
    <>

      <DestinationDetailsHero
        key={destination.id}
        destination={destination}
      />

      <DestinationOverview
        destination={destination}
        details={destination.details}
      />

      <DestinationGallery
        key={destination.id}
        destination={destination}
      />

      <DestinationAttractions
        destination={destination}
      />

      <DestinationActivities
        destination={destination}
      />

      <DestinationTravelTips
        destination={destination}
      />

      <DestinationTripCTA
        destination={destination}
      />

      <RelatedDestinations
        key={destination.id}
        destination={destination}
      />

    </>
  );
}

export default DestinationDetails;