
import { Link } from "react-router-dom";

import {
  MapPin,
  Compass,
  Briefcase,
  ExternalLink,
  ArrowUpRight,
} from "lucide-react";

const actions = [
  {
    title: "Manage Destinations",
    description: "Manage travel destination content",
    path: "/admin/destinations",
    icon: MapPin,
  },
  {
    title: "Manage Experiences",
    description: "Prepare travel experiences",
    path: "/admin/experiences",
    icon: Compass,
  },
  {
    title: "Manage Tour Packages",
    description: "Prepare available tour packages",
    path: "/admin/tour-packages",
    icon: Briefcase,
  },
  {
    title: "View Website",
    description: "Return to the public travel website",
    path: "/",
    icon: ExternalLink,
  },
];

function AdminQuickActions() {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

      <h2 className="font-heading text-xl font-semibold text-primary">
        Quick Actions
      </h2>

      <p className="mt-2 text-sm text-muted">
        Access important management sections
      </p>

      <div className="mt-6 space-y-3">

        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.path}
              to={action.path}
              className="group flex items-center gap-4 rounded-xl border border-gray-100 p-4 transition hover:border-primary/20 hover:bg-cream"
            >

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon size={21} />
              </div>

              <div className="min-w-0 flex-1">

                <h3 className="text-sm font-medium text-primary">
                  {action.title}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {action.description}
                </p>

              </div>

              <ArrowUpRight
                size={17}
                className="shrink-0 text-muted transition group-hover:text-primary"
              />

            </Link>
          );
        })}

      </div>

    </section>
  );
}

export default AdminQuickActions;
