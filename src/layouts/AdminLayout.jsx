
import {
  useState,
  useCallback,
} from "react";

import { Outlet } from "react-router-dom";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";
import AdminMobileMenu from "../components/admin/AdminMobileMenu";

function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
  }, []);

  return (
    <div className="flex min-h-screen bg-cream">

      {/* Desktop Sidebar */}

      <div className="sticky top-0 hidden h-screen shrink-0 lg:block">

        <AdminSidebar
          collapsed={collapsed}
          onToggle={() =>
            setCollapsed((previous) => !previous)
          }
        />

      </div>

      {/* Mobile Navigation */}

      <AdminMobileMenu
        open={mobileOpen}
        onClose={closeMobileMenu}
      />

      {/* Main Content */}

      <div className="min-w-0 flex-1">

        <AdminHeader
          onOpenMenu={() => setMobileOpen(true)}
        />

        <main
          id="admin-main-content"
          className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8"
        >
          <Outlet />
        </main>

        <footer className="px-6 py-5 text-center text-xs text-muted">
          © {new Date().getFullYear()} Isle & Mist.
          Administration Portal.
        </footer>

      </div>

    </div>
  );
}

export default AdminLayout;
