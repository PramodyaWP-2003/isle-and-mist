
import { Link } from "react-router-dom";

import {
  MapPin,
  ArrowRight,
  Star,
} from "lucide-react";

function AdminRecentDestinations({
  destinations = [],
}) {
  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return date.toLocaleDateString(
      "en-GB",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  }

  return (
    <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="font-heading text-xl font-semibold text-primary">
            Recent Destinations
          </h2>

          <p className="mt-2 text-sm text-muted">
            Recently updated destination records
          </p>

        </div>

        <Link
          to="/admin/destinations"
          className="inline-flex items-center gap-2 text-sm font-medium text-secondary hover:text-primary"
        >
          View All
          <ArrowRight size={16} />
        </Link>

      </div>

      {destinations.length === 0 ? (
        <div className="py-12 text-center">

          <MapPin
            size={35}
            className="mx-auto mb-4 text-muted"
          />

          <p className="text-sm text-muted">
            No destinations available.
          </p>

        </div>
      ) : (
        <div className="overflow-x-auto">

          <table className="w-full min-w-[600px] text-left text-sm">

            <thead>

              <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-muted">

                <th scope="col" className="px-3 py-4">
                  Destination
                </th>

                <th scope="col" className="px-3 py-4">
                  Category
                </th>

                <th scope="col" className="px-3 py-4">
                  Status
                </th>

                <th scope="col" className="px-3 py-4">
                  Updated
                </th>

              </tr>

            </thead>

            <tbody>

              {destinations.map((destination) => (
                <tr
                  key={destination.id}
                  className="border-b border-gray-50 transition last:border-none hover:bg-cream/50"
                >

                  <td className="px-3 py-4">

                    <div className="flex items-center gap-3">

                      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10">

                        <MapPin
                          size={20}
                          className="text-primary"
                        />

                        {destination.cover_image_url && (
                          <img
                            src={destination.cover_image_url}
                            alt=""
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover"
                            onError={(event) => {
                              event.currentTarget.style.display =
                                "none";
                            }}
                          />
                        )}

                      </div>

                      <div>

                        <p className="flex items-center gap-2 font-medium text-primary">

                          {destination.name}

                          {destination.featured && (
                            <Star
                              size={13}
                              fill="#DDB892"
                              className="text-accent"
                              aria-label="Featured"
                            />
                          )}

                        </p>

                        <p className="mt-1 max-w-44 truncate text-xs text-muted">
                          {destination.location}
                        </p>

                      </div>

                    </div>

                  </td>

                  <td className="px-3 py-4 text-muted">
                    {destination.category}
                  </td>

                  <td className="px-3 py-4">

                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        destination.status === "published"
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {destination.status === "published"
                        ? "Published"
                        : "Draft"}
                    </span>

                  </td>

                  <td className="whitespace-nowrap px-3 py-4 text-xs text-muted">
                    {formatDate(destination.updated_at)}
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      )}

    </section>
  );
}

export default AdminRecentDestinations;
