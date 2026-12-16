
import { motion } from "framer-motion";

import {
  Database,
  Clock,
} from "lucide-react";

import AdminWelcome from "../components/admin/AdminWelcome";
import AdminStats from "../components/admin/AdminStats";
import AdminDestinationChart from "../components/admin/AdminDestinationChart";
import AdminRecentDestinations from "../components/admin/AdminRecentDestinations";
import AdminQuickActions from "../components/admin/AdminQuickActions";

import DataLoader from "../components/ui/DataLoader";
import DataError from "../components/ui/DataError";

import useAdminStats from "../hooks/useAdminStats";

function AdminDashboard() {
  const {
    data,
    loading,
    error,
    refresh,
  } = useAdminStats();

  return (
    <div className="space-y-6">

      <AdminWelcome
        onRefresh={refresh}
        loading={loading}
      />

      {loading ? (
        <DataLoader
          message="Loading administrator dashboard..."
        />
      ) : error ? (
        <DataError
          message={error}
          onRetry={refresh}
        />
      ) : data ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-6"
        >

          {/* Database Information */}

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div className="flex items-center gap-2 text-xs font-medium text-green-700">

              <Database size={16} />

              <span className="h-2 w-2 rounded-full bg-green-500" />

              Supabase data loaded

            </div>

            <div className="flex items-center gap-2 text-xs text-muted">

              <Clock size={15} />

              Last updated:{" "}

              {new Date(
                data.updatedAt
              ).toLocaleTimeString()}

            </div>

          </div>

          {/* Statistics */}

          <AdminStats stats={data.stats} />

          {/* Chart and Quick Actions */}

          <div className="grid gap-6 xl:grid-cols-2">

            <AdminDestinationChart
              stats={data.stats}
            />

            <AdminQuickActions />

          </div>

          {/* Recent Destinations */}

          <AdminRecentDestinations
            destinations={data.recentDestinations}
          />

        </motion.div>
      ) : null}

    </div>
  );
}

export default AdminDashboard;
