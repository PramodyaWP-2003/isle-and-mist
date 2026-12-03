
import { useLocation } from "react-router-dom";

import {
  Menu,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";
import { adminNavigation } from "../../data/adminNavigation";

function AdminHeader({ onOpenMenu }) {
  const { user } = useAuth();

  const location = useLocation();

  const currentPage = adminNavigation.find(
    (item) =>
      item.end
        ? location.pathname === item.path
        : location.pathname === item.path ||
          location.pathname.startsWith(`${item.path}/`)
  );

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-gray-100 bg-white px-4 sm:px-6 lg:px-8">

      <div className="flex min-w-0 items-center gap-4">

        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open admin navigation"
          className="rounded-lg p-2 text-primary hover:bg-cream lg:hidden"
        >
          <Menu size={25} />
        </button>

        <div className="min-w-0">

          <p className="text-xs text-muted">
            Administration
          </p>

          <h1 className="truncate font-heading text-xl font-semibold text-primary sm:text-2xl">
            {currentPage?.label || "Admin Panel"}
          </h1>

        </div>

      </div>

      <div className="flex shrink-0 items-center gap-3">

        <div className="hidden items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-xs font-medium text-green-700 md:flex">
          <ShieldCheck size={16} />
          Admin Access
        </div>

        <div className="hidden h-9 w-px bg-gray-200 md:block" />

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRound size={22} />
          </div>

          <div className="hidden sm:block">

            <p className="max-w-40 truncate text-sm font-semibold text-primary">
              {user?.name || "Administrator"}
            </p>

            <p className="text-xs text-muted">
              Administrator
            </p>

          </div>

        </div>

      </div>

    </header>
  );
}

export default AdminHeader;
