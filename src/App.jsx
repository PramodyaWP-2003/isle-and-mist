
import { lazy, Suspense } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import AdminLayout from "./layouts/AdminLayout";

import ScrollToTop from "./components/ScrollToTop";
import PageSEO from "./components/PageSEO";
import PageLoader from "./components/PageLoader";

import AuthProvider from "./context/AuthProvider";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import GuestRoute from "./components/auth/GuestRoute";
import AdminRoute from "./components/auth/AdminRoute";

import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

const Destinations = lazy(
  () => import("./pages/Destinations")
);

const DestinationDetails = lazy(
  () => import("./pages/DestinationDetails")
);

const Experiences = lazy(
  () => import("./pages/Experiences")
);

const TourPackages = lazy(
  () => import("./pages/TourPackages")
);

const TourPackageDetails = lazy(
  () => import("./pages/TourPackageDetails")
);

const TripPlanner = lazy(
  () => import("./pages/TripPlanner")
);

const TravelGuide = lazy(
  () => import("./pages/TravelGuide")
);

const About = lazy(
  () => import("./pages/About")
);

const Contact = lazy(
  () => import("./pages/Contact")
);

const Login = lazy(
  () => import("./pages/Login")
);

const Register = lazy(
  () => import("./pages/Register")
);

const Dashboard = lazy(
  () => import("./pages/Dashboard")
);

const AdminDashboard = lazy(
  () => import("./pages/AdminDashboard")
);

const AdminPlaceholder = lazy(
  () => import("./pages/admin/AdminPlaceholder")
);

const AdminDestinations = lazy(
  () => import("./pages/admin/AdminDestinations")
);

const AdminDestinationCreate = lazy(
  () => import("./pages/admin/AdminDestinationCreate")
);

const AdminDestinationEdit = lazy(
  () => import("./pages/admin/AdminDestinationEdit")
);

const AdminDestinationMedia = lazy(
  () => import("./pages/admin/AdminDestinationMedia")
);

const DatabaseTest = import.meta.env.DEV
  ? lazy(() => import("./pages/DatabaseTest"))
  : null;

function App() {
  return (
    <BrowserRouter>

      <AuthProvider>

        <ScrollToTop />

        <PageSEO />

        <Suspense fallback={<PageLoader />}>

          <Routes>

            {/* Public Website */}

            <Route element={<MainLayout />}>

              <Route
                path="/"
                element={<Home />}
              />

              <Route
                path="/destinations"
                element={<Destinations />}
              />

              <Route
                path="/destinations/:id"
                element={<DestinationDetails />}
              />

              <Route
                path="/experiences"
                element={<Experiences />}
              />

              <Route
                path="/tour-packages"
                element={<TourPackages />}
              />

              <Route
                path="/tour-packages/:id"
                element={<TourPackageDetails />}
              />

              <Route
                path="/trip-planner"
                element={<TripPlanner />}
              />

              <Route
                path="/travel-guide"
                element={<TravelGuide />}
              />

              <Route
                path="/about"
                element={<About />}
              />

              <Route
                path="/contact"
                element={<Contact />}
              />

              <Route element={<ProtectedRoute />}>

                <Route
                  path="/dashboard"
                  element={<Dashboard />}
                />

              </Route>

            </Route>

            {/* Guest Routes */}

            <Route element={<GuestRoute />}>

              <Route
                path="/login"
                element={<Login />}
              />

              <Route
                path="/register"
                element={<Register />}
              />

            </Route>

            {/* Administrator Routes */}

            <Route element={<AdminRoute />}>

              <Route
                path="/admin"
                element={<AdminLayout />}
              >

                <Route
                  index
                  element={<AdminDashboard />}
                />

                <Route
                  path="destinations"
                  element={<AdminDestinations />}
                />

                <Route
                  path="destinations/new"
                  element={<AdminDestinationCreate />}
                />

                <Route
                  path="destinations/:id/edit"
                  element={<AdminDestinationEdit />}
                />

                <Route
                  path="destinations/:id/media"
                  element={<AdminDestinationMedia />}
                />

                <Route
                  path="experiences"
                  element={
                    <AdminPlaceholder
                      title="Experience Management"
                      description="Manage travel experiences and activities."
                      step="Step 27"
                    />
                  }
                />

                <Route
                  path="tour-packages"
                  element={
                    <AdminPlaceholder
                      title="Tour Package Management"
                      description="Manage available travel packages and itineraries."
                      step="Step 28"
                    />
                  }
                />

                <Route
                  path="users"
                  element={
                    <AdminPlaceholder
                      title="Traveler Management"
                      description="Manage registered traveler accounts."
                      step="Step 29"
                    />
                  }
                />

                <Route
                  path="trips"
                  element={
                    <AdminPlaceholder
                      title="Saved Trip Management"
                      description="Manage traveler itineraries and saved trips."
                      step="Step 29"
                    />
                  }
                />

                <Route
                  path="inquiries"
                  element={
                    <AdminPlaceholder
                      title="Contact Inquiries"
                      description="Manage messages submitted through the contact form."
                      step="Step 30"
                    />
                  }
                />

                <Route
                  path="settings"
                  element={
                    <AdminPlaceholder
                      title="Platform Settings"
                      description="Review administration and platform security settings."
                      step="Step 31"
                    />
                  }
                />

                <Route
                  path="*"
                  element={<NotFound />}
                />

              </Route>

            </Route>

            {/* Development Database Test */}

            {import.meta.env.DEV &&
              DatabaseTest && (
                <Route
                  path="/database-test"
                  element={<DatabaseTest />}
                />
              )}

            <Route
              path="*"
              element={<NotFound />}
            />

          </Routes>

        </Suspense>

      </AuthProvider>

    </BrowserRouter>
  );
}

export default App;
