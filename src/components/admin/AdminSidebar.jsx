
import { useState } from "react";

import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  Mountain,
  ExternalLink,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";

import { adminNavigation } from "../../data/adminNavigation";
import useAuth from "../../hooks/useAuth";

function AdminSidebar({
  collapsed = false,
  onToggle,
  onNavigate,
  mobile = false,
}) {
  const { logout } = useAuth();

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    try {
      setLoading(true);
      setError("");

      await logout();

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside
      className={`flex h-full flex-col bg-primary text-white transition-[width] duration-300 motion-reduce:transition-none ${
        collapsed ? "w-20" : "w-64"
      }`}
    >

      {/* Brand */}

      <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-5">

        <Link
          to="/admin"
          onClick={onNavigate}
          className="flex items-center gap-3"
          aria-label="Isle and Mist admin home"
        >
          <Mountain
            size={30}
            className="shrink-0 text-accent"
          />

          {!collapsed && (
            <div>
              <h2 className="font-heading text-xl font-semibold">
                Isle & Mist
              </h2>

              <p className="text-[10px] uppercase tracking-widest text-accent">
                Admin Panel
              </p>
            </div>
          )}
        </Link>

        {mobile && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation"
            className="text-white/70 hover:text-white"
          >
            <X size={22} />
          </button>
        )}

      </div>

      {/* Navigation */}

      <nav
        aria-label="Admin navigation"
        className="flex-1 overflow-y-auto px-3 py-6"
      >

        {!collapsed && (
          <p className="mb-4 px-3 text-[10px] font-medium uppercase tracking-widest text-white/40">
            Workspace
          </p>
        )}

        <div className="space-y-2">

          {adminNavigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                aria-label={item.label}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    collapsed ? "justify-center" : ""
                  } ${
                    isActive
                      ? "bg-white/15 font-medium text-white"
                      : "text-white/65 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <Icon
                  size={20}
                  className="shrink-0"
                />

                {!collapsed && (
                  <span>{item.label}</span>
                )}

              </NavLink>
            );
          })}

        </div>
      </nav>

      {/* Bottom actions */}

      <div className="space-y-2 border-t border-white/10 p-3">

        {error && (
          <p
            role="alert"
            className="break-words p-2 text-xs text-red-200"
          >
            {error}
          </p>
        )}

        <Link
          to="/"
          onClick={onNavigate}
          aria-label="View website"
          title="View Website"
          className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/70 hover:bg-white/10 hover:text-white ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <ExternalLink size={20} />

          {!collapsed && (
            <span>View Website</span>
          )}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loading}
          aria-label="Logout"
          title="Logout"
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-200 hover:bg-red-500/10 disabled:opacity-50 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <LogOut size={20} />

          {!collapsed && (
            <span>
              {loading ? "Signing Out..." : "Logout"}
            </span>
          )}
        </button>

        {!mobile && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={
              collapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            aria-expanded={!collapsed}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/50 hover:bg-white/10 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            {collapsed ? (
              <PanelLeftOpen size={20} />
            ) : (
              <PanelLeftClose size={20} />
            )}

            {!collapsed && (
              <span>Collapse Sidebar</span>
            )}
          </button>
        )}

      </div>

    </aside>
  );
}

export default AdminSidebar;
