
import {
  MapPin,
  CheckCircle,
  FileText,
  Star,
} from "lucide-react";

import AdminStatCard from "../AdminStatCard";

function DestinationManagementStats({
  destinations = [],
}) {
  const total = destinations.length;

  const published = destinations.filter(
    (item) => item.status === "published"
  ).length;

  const drafts = destinations.filter(
    (item) => item.status === "draft"
  ).length;

  const featured = destinations.filter(
    (item) =>
      item.featured &&
      item.status === "published"
  ).length;

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

      <AdminStatCard
        title="Total Destinations"
        value={total}
        description="All destination records"
        icon={MapPin}
        color="green"
      />

      <AdminStatCard
        title="Published"
        value={published}
        description="Published destinations"
        icon={CheckCircle}
        color="emerald"
      />

      <AdminStatCard
        title="Draft Destinations"
        value={drafts}
        description="Unpublished destinations"
        icon={FileText}
        color="amber"
      />

      <AdminStatCard
        title="Featured"
        value={featured}
        description="Published featured destinations"
        icon={Star}
        color="blue"
      />

    </section>
  );
}

export default DestinationManagementStats;
