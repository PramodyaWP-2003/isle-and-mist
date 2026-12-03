
import { Link } from "react-router-dom";

import {
  Construction,
  ArrowLeft,
} from "lucide-react";

function AdminPlaceholder({
  title,
  description,
  step,
}) {
  return (
    <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-10">

      <Link
        to="/admin"
        className="inline-flex items-center gap-2 text-sm font-medium text-secondary"
      >
        <ArrowLeft size={17} />
        Back to Overview
      </Link>

      <div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center">

        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-primary/10 text-primary">

          <Construction size={42} />

        </div>

        <p className="mb-3 rounded-full bg-amber-50 px-4 py-2 text-xs font-medium text-amber-700">
          Upcoming Development
        </p>

        <h2 className="font-heading text-3xl font-semibold text-primary">
          {title}
        </h2>

        <p className="mt-4 text-sm leading-relaxed text-muted">
          {description}
        </p>

        <p className="mt-6 text-sm font-medium text-secondary">
          Planned for {step}
        </p>

        <Link
          to="/admin"
          className="mt-8 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-white transition hover:bg-secondary"
        >
          Return to Dashboard
        </Link>

      </div>

    </section>
  );
}

export default AdminPlaceholder;
