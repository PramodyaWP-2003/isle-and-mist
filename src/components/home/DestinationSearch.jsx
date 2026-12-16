import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  MapPin,
  Compass,
  CalendarDays,
  Search,
} from "lucide-react";

import SectionHeading from "../ui/SectionHeading";

import {
  useDestinations,
} from "../../hooks/useDestinations";

import { getToday } from "../../utils/tripGenerator";

const experiences = [
  "Adventure",
  "Beach",
  "Culture",
  "Wildlife",
  "Nature",
  "Food",
];

function DestinationSearch() {
  const navigate = useNavigate();

  const {
    destinations,
    loading,
    error,
    retry,
  } = useDestinations();

  const [destination, setDestination] = useState("");
  const [experience, setExperience] = useState("");
  const [travelDate, setTravelDate] = useState("");

  function handleSearch(event) {
    event.preventDefault();

    const params = new URLSearchParams();

    if (destination) {
      params.set("destination", destination);
    }

    if (experience) {
      params.set("experience", experience);
    }

    if (travelDate) {
      params.set("date", travelDate);
    }

    const query = params.toString();

    navigate(
      query
        ? `/destinations?${query}`
        : "/destinations"
    );
  }

  const fieldClass =
    "w-full bg-cream border border-primary/10 rounded-xl px-4 py-3 text-sm text-primary outline-none focus:border-secondary";

  return (
    <section className="section-padding bg-cream">

      <div className="section-container">

        <SectionHeading
          subtitle="Start Your Journey"
          title="Find Your Perfect Adventure"
          description="Discover destinations and experiences that match your travel dreams."
        />

        <form
          onSubmit={handleSearch}
          className="bg-white rounded-3xl shadow-lg border border-primary/10 p-6 md:p-8"
        >

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-end">

            <div>

              <label
                htmlFor="home-destination"
                className="flex items-center gap-2 text-primary text-sm font-medium mb-3"
              >
                <MapPin size={18} />
                Destination
              </label>

              <select
                id="home-destination"
                value={destination}
                disabled={loading || Boolean(error)}
                onChange={(event) =>
                  setDestination(event.target.value)
                }
                className={fieldClass}
              >

                <option value="">
                  {loading
                    ? "Loading destinations..."
                    : "All destinations"}
                </option>

                {destinations.map((item) => (
                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.name}
                  </option>
                ))}

              </select>

            </div>

            <div>

              <label
                htmlFor="home-experience"
                className="flex items-center gap-2 text-primary text-sm font-medium mb-3"
              >
                <Compass size={18} />
                Experience
              </label>

              <select
                id="home-experience"
                value={experience}
                onChange={(event) =>
                  setExperience(event.target.value)
                }
                className={fieldClass}
              >

                <option value="">
                  All experiences
                </option>

                {experiences.map((item) => (
                  <option
                    key={item}
                    value={item.toLowerCase()}
                  >
                    {item}
                  </option>
                ))}

              </select>

            </div>

            <div>

              <label
                htmlFor="home-date"
                className="flex items-center gap-2 text-primary text-sm font-medium mb-3"
              >
                <CalendarDays size={18} />
                Travel Date
              </label>

              <input
                id="home-date"
                type="date"
                min={getToday()}
                value={travelDate}
                onChange={(event) =>
                  setTravelDate(event.target.value)
                }
                className={fieldClass}
              />

            </div>

            <button
              type="submit"
              className="flex items-center justify-center gap-3 bg-primary text-white rounded-xl px-6 py-3.5 text-sm font-medium hover:bg-secondary transition-colors"
            >
              <Search size={20} />
              Explore Now
            </button>

          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 text-sm text-red-700"
            >
              Unable to load destination choices.

              <button
                type="button"
                onClick={retry}
                className="ml-2 underline"
              >
                Retry
              </button>
            </div>
          )}

        </form>

      </div>

    </section>
  );
}

export default DestinationSearch;