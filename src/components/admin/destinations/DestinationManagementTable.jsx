
import { Link } from "react-router-dom";

import {
  MapPin,
  Star,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  Images,
} from "lucide-react";

function DestinationManagementTable({
  destinations = [],
  busy = false,
  onToggleStatus,
  onToggleFeatured,
  onDelete,
}) {
  function formatDate(value) {
    if (!value) return "—";

    return new Date(value).toLocaleDateString(
      "en-GB",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  }

  if (destinations.length === 0) {
    return (
      <section className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">

        <MapPin
          size={45}
          className="mx-auto mb-5 text-secondary"
        />

        <h3 className="font-heading text-xl font-semibold text-primary">
          No Destinations Found
        </h3>

        <p className="mt-3 text-sm text-muted">
          Try changing your filters or add a new destination.
        </p>

        <Link
          to="/admin/destinations/new"
          className="mt-6 inline-block rounded-xl bg-primary px-5 py-3 text-sm text-white"
        >
          Add Destination
        </Link>

      </section>
    );
  }

  return (
    <section className="min-w-0 rounded-2xl border border-gray-100 bg-white shadow-sm">

      <div className="border-b border-gray-100 p-5">

        <h3 className="font-heading text-xl font-semibold text-primary">
          All Destinations
        </h3>

        <p className="mt-2 text-sm text-muted">
          Manage destination information, photographs and publication status.
        </p>

      </div>

      <div className="overflow-x-auto">

        <table className="w-full min-w-[1100px] text-left text-sm">

          <thead className="bg-cream/60">

            <tr className="text-xs uppercase tracking-wide text-muted">

              {[
                "Destination",
                "Category",
                "Rating",
                "Status",
                "Featured",
                "Updated",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-4 py-4"
                >
                  {heading}
                </th>
              ))}

            </tr>

          </thead>

          <tbody>

            {destinations.map((destination) => {
              const published =
                destination.status === "published";

              return (
                <tr
                  key={destination.id}
                  className="border-t border-gray-100 hover:bg-cream/30"
                >

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-3">

                      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10">

                        <MapPin
                          size={23}
                          className="text-secondary"
                        />

                        {destination.cover_image_url && (
                          <img
                            key={destination.cover_image_url}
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

                        <p className="font-semibold text-primary">
                          {destination.name}
                        </p>

                        <p className="mt-1 max-w-40 truncate text-xs text-muted">
                          {destination.location}
                        </p>

                        <p className="mt-1 text-[11px] text-muted">
                          /{destination.slug}
                        </p>

                      </div>

                    </div>

                  </td>

                  <td className="px-4 py-4 text-muted">
                    {destination.category}
                  </td>

                  <td className="px-4 py-4">

                    <div className="flex items-center gap-1">

                      <Star
                        size={15}
                        fill="#DDB892"
                        className="text-accent"
                      />

                      {Number(
                        destination.rating ?? 0
                      ).toFixed(1)}

                    </div>

                  </td>

                  <td className="px-4 py-4">

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        onToggleStatus(destination)
                      }
                      title={
                        published
                          ? "Move to draft"
                          : "Publish destination"
                      }
                      className={`rounded-full px-3 py-1.5 text-xs font-medium disabled:opacity-50 ${
                        published
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {published ? "Published" : "Draft"}
                    </button>

                  </td>

                  <td className="px-4 py-4">

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        onToggleFeatured(destination)
                      }
                      aria-label={`Change featured status for ${destination.name}`}
                      aria-pressed={destination.featured}
                      title="Change featured status"
                      className="rounded-lg p-2 hover:bg-cream disabled:opacity-50"
                    >

                      <Star
                        size={21}
                        fill={
                          destination.featured
                            ? "#DDB892"
                            : "none"
                        }
                        className={
                          destination.featured
                            ? "text-accent"
                            : "text-gray-300"
                        }
                      />

                    </button>

                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-xs text-muted">
                    {formatDate(destination.updated_at)}
                  </td>

                  <td className="px-4 py-4">

                    <div className="flex items-center gap-2">

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          onToggleStatus(destination)
                        }
                        title={
                          published
                            ? "Unpublish"
                            : "Publish"
                        }
                        aria-label={
                          published
                            ? `Unpublish ${destination.name}`
                            : `Publish ${destination.name}`
                        }
                        className="rounded-lg bg-green-50 p-2 text-green-700 hover:bg-green-100 disabled:opacity-50"
                      >
                        {published ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>

                      <Link
                        to={`/admin/destinations/${destination.id}/edit`}
                        title="Edit destination"
                        aria-label={`Edit ${destination.name}`}
                        className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                      >
                        <Pencil size={17} />
                      </Link>

                      <Link
                        to={`/admin/destinations/${destination.id}/media`}
                        title="Manage destination images"
                        aria-label={`Manage ${destination.name} images`}
                        className="rounded-lg bg-purple-50 p-2 text-purple-600 hover:bg-purple-100"
                      >
                        <Images size={17} />
                      </Link>

                      {published && (
                        <Link
                          to={`/destinations/${destination.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open public destination page"
                          aria-label={`Open ${destination.name} public page`}
                          className="rounded-lg bg-gray-100 p-2 text-secondary hover:bg-gray-200"
                        >
                          <ExternalLink size={17} />
                        </Link>
                      )}

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          onDelete(destination)
                        }
                        title="Delete destination"
                        aria-label={`Delete ${destination.name}`}
                        className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>

                  </td>

                </tr>
              );
            })}

          </tbody>

        </table>

      </div>

    </section>
  );
}

export default DestinationManagementTable;
