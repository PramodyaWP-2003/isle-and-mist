
import {
  ShieldCheck,
  RefreshCw,
  Mountain,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

function AdminWelcome({ onRefresh, loading }) {
  const { user } = useAuth();

  const date = new Intl.DateTimeFormat(
    "en-GB",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  ).format(new Date());

  return (
    <section className="relative overflow-hidden rounded-3xl bg-primary p-6 text-white sm:p-8">

      <Mountain
        size={280}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -right-12 text-white/5"
      />

      <div className="relative z-10">

        <div className="mb-5 flex items-center gap-2 text-sm text-accent">
          <ShieldCheck size={18} />
          Administration Portal
        </div>

        <p className="mb-3 text-xs text-white/60">
          {date}
        </p>

        <h2 className="font-heading text-3xl font-semibold sm:text-4xl">
          Welcome, {user?.name || "Administrator"}
        </h2>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70">
          Manage your travel content, monitor
          destination information and keep the
          Isle & Mist platform up to date.
        </p>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm transition hover:bg-white/20 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={
              loading
                ? "animate-spin motion-reduce:animate-none"
                : ""
            }
          />

          {loading
            ? "Refreshing..."
            : "Refresh Dashboard"}

        </button>

      </div>

    </section>
  );
}

export default AdminWelcome;
