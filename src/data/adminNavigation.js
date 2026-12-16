
import {
  LayoutDashboard,
  MapPin,
  Compass,
  Briefcase,
  Mail,
} from "lucide-react";

export const adminNavigation = [
  {
    label: "Overview",
    path: "/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Destinations",
    path: "/admin/destinations",
    icon: MapPin,
  },
  {
    label: "Experiences",
    path: "/admin/experiences",
    icon: Compass,
  },
  {
    label: "Tour Packages",
    path: "/admin/tour-packages",
    icon: Briefcase,
  },
  {
    label: "Inquiries",
    path: "/admin/inquiries",
    icon: Mail,
  },
];
