
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import useAuth from "../../hooks/useAuth";

import DataLoader from "../ui/DataLoader";

function GuestRoute() {
  const {
    isAuthenticated,
    isAdmin,
    loading,
  } = useAuth();

  const location = useLocation();

  if (loading) {
    return (
      <DataLoader message="Checking your session..." />
    );
  }

  if (isAuthenticated) {
    const from = location.state?.from;

    const allowedReturnPaths = [
      "/dashboard",
      "/trip-planner",
    ];

    const destination = isAdmin
      ? "/admin"
      : allowedReturnPaths.includes(
          from?.pathname
        )
        ? `${from.pathname}${from.search || ""}`
        : "/dashboard";

    return (
      <Navigate
        to={destination}
        replace
      />
    );
  }

  return <Outlet />;
}

export default GuestRoute;
