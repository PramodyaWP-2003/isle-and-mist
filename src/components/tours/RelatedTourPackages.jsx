import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import SectionHeading from "../ui/SectionHeading";
import DataLoader from "../ui/DataLoader";
import DataError from "../ui/DataError";

import TourExploreCard from "./TourExploreCard";

import {
  useTourPackages,
} from "../../hooks/useTourPackages";

function RelatedTourPackages({ tour }) {
  const {
    packages,
    loading,
    error,
    retry,
  } = useTourPackages();

  const relatedPackages = packages
    .filter((item) => item.id !== tour.id)
    .sort((a, b) => {
      const aMatch =
        a.category === tour.category ? 1 : 0;

      const bMatch =
        b.category === tour.category ? 1 : 0;

      return (
        bMatch - aMatch ||
        Math.abs(a.price - tour.price) -
          Math.abs(b.price - tour.price)
      );
    })
    .slice(0, 3);

  if (
    !loading &&
    !error &&
    !relatedPackages.length
  ) {
    return null;
  }

  return (
    <section className="section-padding bg-cream">
      <div className="section-container">
        <SectionHeading
          subtitle="Discover More Journeys"
          title="You May Also Like"
          description="Explore more unforgettable tour packages across Sri Lanka."
        />

        {loading ? (
          <DataLoader message="Loading related journeys..." />
        ) : error ? (
          <DataError
            message={error}
            onRetry={retry}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mt-10">
            {relatedPackages.map((item, index) => (
              <TourExploreCard
                key={item.id}
                tour={item}
                details={item.details}
                index={index}
              />
            ))}
          </div>
        )}

        <div className="text-center mt-10">
          <Link
            to="/tour-packages"
            className="inline-flex items-center gap-3 bg-primary text-white rounded-full px-7 py-4 text-sm font-semibold hover:bg-secondary transition-colors"
          >
            View All Tour Packages
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default RelatedTourPackages;