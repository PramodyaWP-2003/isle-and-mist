
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ShieldCheck,
  Database,
  Users,
  MapPin,
  LogOut,
  ArrowLeft,
} from "lucide-react";

import useAuth from "../hooks/useAuth";

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    try {
      setLoading(true);
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-cream py-12">
      <div className="section-container">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-primary"
          >
            <ArrowLeft size={18} />
            Back to Website
          </Link>

          <button
            type="button"
            disabled={loading}
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-white disabled:opacity-60"
          >
            <LogOut size={18} />
            {loading ? "Signing Out..." : "Logout"}
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-5 rounded-xl bg-red-50 p-4 text-red-700"
          >
            {error}
          </p>
        )}

        <div className="rounded-3xl bg-primary p-8 text-white">
          <ShieldCheck
            size={48}
            className="mb-5 text-accent"
          />

          <p className="mb-2 text-sm text-accent">
            ISLE & MIST ADMINISTRATION
          </p>

          <h1 className="font-heading text-4xl">
            Welcome, {user?.name}
          </h1>

          <p className="mt-4 text-white/80">
            Administrator access verified successfully.
          </p>
        </div>

        <div className="my-8 rounded-xl bg-green-100 p-5 text-green-800">
          Administrator page loaded successfully.
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Destinations",
              description: "Manage destination information.",
              icon: MapPin,
            },
            {
              title: "Database",
              description: "Manage platform information.",
              icon: Database,
            },
            {
              title: "User Management",
              description: "Manage registered travelers.",
              icon: Users,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <Icon
                  size={30}
                  className="mb-4 text-primary"
                />

                <h2 className="font-heading text-xl text-primary">
                  {item.title}
                </h2>

                <p className="mt-2 text-sm text-muted">
                  {item.description}
                </p>

                <p className="mt-4 text-xs text-muted">
                  Management features coming soon.
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl bg-white p-6">
          <h2 className="mb-5 font-heading text-2xl text-primary">
            Account Information
          </h2>

          <div className="space-y-3 text-sm">
            <p>
              <strong>Name:</strong> {user?.name}
            </p>

            <p>
              <strong>Email:</strong> {user?.email}
            </p>

            <p>
              <strong>Role:</strong> {user?.role}
            </p>

            <p className="break-all">
              <strong>User ID:</strong> {user?.id}
            </p>
          </div>
        </div>

      </div>
    </main>
  );
}

export default AdminDashboard;
