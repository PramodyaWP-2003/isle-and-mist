
import { Link } from "react-router-dom";

import {
  MapPin,
  Plus,
  RefreshCw,
} from "lucide-react";

function DestinationManagementHeader({
  onRefresh,
  loading,
  disabled = false,
}) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-5">

      <div>

        <div className="mb-3 flex items-center gap-2 text-sm text-secondary">
          <MapPin size={18} />
          Content Management
        </div>

        <h2 className="font-heading text-3xl font-semibold text-primary">
          Destination Management
        </h2>

        <p className="mt-2 text-sm text-muted">
          Create, edit and manage Sri Lankan travel destinations.
        </p>

      </div>

      <div className="flex flex-wrap items-center gap-3">

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading || disabled}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-primary hover:bg-cream disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={
              loading
                ? "animate-spin motion-reduce:animate-none"
                : ""
            }
          />

          Refresh
        </button>

        <Link
          to="/admin/destinations/new"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white transition hover:bg-secondary"
        >
          <Plus size={19} />
          Add Destination
        </Link>

      </div>

    </section>
  );
}

export default DestinationManagementHeader;
