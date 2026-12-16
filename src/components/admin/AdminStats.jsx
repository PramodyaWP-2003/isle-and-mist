
import {
  MapPin,
  CheckCircle,
  FileText,
  Star,
} from "lucide-react";

import AdminStatCard from "./AdminStatCard";

function AdminStats({ stats }) {
  const cards = [
    {
      title: "Total Destinations",
      value: stats.total,
      description: "All destination records",
      icon: MapPin,
      color: "green",
    },
    {
      title: "Published",
      value: stats.published,
      description: "Visible on the public website",
      icon: CheckCircle,
      color: "emerald",
    },
    {
      title: "Draft Destinations",
      value: stats.drafts,
      description: "Waiting to be published",
      icon: FileText,
      color: "amber",
    },
    {
      title: "Featured",
      value: stats.featured,
      description: "Published featured destinations",
      icon: Star,
      color: "blue",
    },
  ];

  return (
    <section
      aria-label="Destination statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >

      {cards.map((card) => (
        <AdminStatCard
          key={card.title}
          {...card}
        />
      ))}

    </section>
  );
}

export default AdminStats;
