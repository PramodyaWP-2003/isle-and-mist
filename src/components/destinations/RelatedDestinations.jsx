import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import SectionHeading from "../ui/SectionHeading";
import DestinationCard from "../ui/DestinationCard";
import DataLoader from "../ui/DataLoader";
import DataError from "../ui/DataError";

import {
  useDestinations,
} from "../../hooks/useDestinations";

function normalize(value = "") {
  return String(value).toLowerCase().trim();
}

function getMatchScore(current, candidate) {
  let score = 0;

  if (
    normalize(current.category) ===
    normalize(candidate.category)
  ) {
    score += 3;
  }

  const currentExperiences =
    (current.experiences || []).map(normalize);

  const candidateExperiences =
    (candidate.experiences || []).map(normalize);

  candidateExperiences.forEach((experience) => {
    if (currentExperiences.includes(experience)) {
      score += 1;
    }
  });

  return score;
}

function RelatedDestinations({ destination }) {
  const reduceMotion = useReducedMotion();

  const {
    destinations,
    loading,
    error,
    retry,
  } = useDestinations();

  const relatedDestinations = destinations
    .filter((item) => item.id !== destination.id)

    .map((item) => ({
      destination: item,
      score: getMatchScore(destination, item),
    }))

    .sort(
      (a, b) =>
        b.score - a.score ||
        b.destination.rating -
          a.destination.rating
    )

    .slice(0, 3)

    .map((item) => item.destination);

  if (
    !loading &&
    !error &&
    relatedDestinations.length === 0
  ) {
    return null;
  }

  return (
    <section className="section-padding bg-white">

      <div className="section-container">

        <SectionHeading
          subtitle="Continue Exploring"
          title="You May Also Like"
          description="Discover more incredible destinations and unforgettable experiences across Sri Lanka."
        />

        {loading ? (

          <DataLoader
            message="Finding related destinations..."
          />

        ) : error ? (

          <DataError
            message={error}
            onRetry={retry}
          />

        ) : (

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

            {relatedDestinations.map((item, index) => (

              <motion.div
                key={item.id}
                className="h-full"
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 25 }
                }
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{ once: true }}
                transition={{
                  duration: reduceMotion ? 0 : 0.4,
                  delay: reduceMotion ? 0 : index * 0.1,
                }}
              >

                <DestinationCard destination={item} />

              </motion.div>

            ))}

          </div>

        )}

        <div className="flex justify-center mt-10">

          <Link
            to="/destinations"
            className="inline-flex items-center gap-3 bg-primary text-white rounded-full px-7 py-3 font-medium hover:bg-secondary transition-colors"
          >
            Explore All Destinations
            <ArrowRight size={18} />
          </Link>

        </div>

      </div>

    </section>
  );
}

export default RelatedDestinations;