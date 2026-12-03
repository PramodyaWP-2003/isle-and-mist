
import {
  LayoutDashboard,
  MapPin,
  Compass,
  Briefcase,
  Users,
  CalendarDays,
  Mail,
  Settings,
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
    label: "Travelers",
    path: "/admin/users",
    icon: Users,
  },
  {
    label: "Saved Trips",
    path: "/admin/trips",
    icon: CalendarDays,
  },
  {
    label: "Inquiries",
    path: "/admin/inquiries",
    icon: Mail,
  },
  {
    label: "Settings",
    path: "/admin/settings",
    icon: Settings,
  },
];
