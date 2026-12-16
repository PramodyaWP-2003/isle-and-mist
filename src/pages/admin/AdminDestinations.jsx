
import {
  useState,
  useRef,
} from "react";

import {
  useLocation,
} from "react-router-dom";

import {
  CheckCircle,
  AlertCircle,
  X,
} from "lucide-react";

import DestinationManagementHeader from "../../components/admin/destinations/DestinationManagementHeader";

import DestinationManagementStats from "../../components/admin/destinations/DestinationManagementStats";

import DestinationManagementFilters from "../../components/admin/destinations/DestinationManagementFilters";

import DestinationManagementTable from "../../components/admin/destinations/DestinationManagementTable";

import DestinationDeleteDialog from "../../components/admin/destinations/DestinationDeleteDialog";

import DataLoader from "../../components/ui/DataLoader";
import DataError from "../../components/ui/DataError";

import useAdminDestinations from "../../hooks/useAdminDestinations";

import {
  updateDestinationStatus,
  updateDestinationFeatured,
  deleteDestination,
} from "../../services/adminDestinationService";

function AdminDestinations() {
  const location = useLocation();

  const {
    destinations,
    filteredDestinations,
    loading,
    error,

    search,
    setSearch,

    category,
    setCategory,

    status,
    setStatus,

    sort,
    setSort,

    refresh,
    resetFilters,
  } = useAdminDestinations();

  const [busy, setBusy] = useState(false);

  const operationLock = useRef(false);

  const [message, setMessage] = useState(
    location.state?.message || ""
  );

  const [actionError, setActionError] =
    useState("");

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const [deleteError, setDeleteError] =
    useState("");

  async function runAction(action, successMessage) {
    if (operationLock.current) return;

    operationLock.current = true;

    setBusy(true);
    setMessage("");
    setActionError("");

    try {
      await action();

      setMessage(successMessage);

      refresh();

    } catch (error) {
      setActionError(error.message);
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  function handleToggleStatus(destination) {
    const nextStatus =
      destination.status === "published"
        ? "draft"
        : "published";

    const successMessage =
      nextStatus === "published"
        ? `${destination.name} was published.`
        : `${destination.name} was moved to draft.`;

    return runAction(
      () =>
        updateDestinationStatus(
          destination.id,
          nextStatus
        ),
      successMessage
    );
  }

  function handleToggleFeatured(destination) {
    const nextFeatured = !destination.featured;

    return runAction(
      () =>
        updateDestinationFeatured(
          destination.id,
          nextFeatured
        ),
      nextFeatured
        ? `${destination.name} was marked as featured.`
        : `${destination.name} was removed from featured destinations.`
    );
  }

  function openDeleteDialog(destination) {
    setDeleteError("");
    setDeleteTarget(destination);
  }

  function closeDeleteDialog() {
    if (operationLock.current) return;

    setDeleteTarget(null);
    setDeleteError("");
  }

  async function handleDelete() {
    if (!deleteTarget || operationLock.current) {
      return;
    }

    operationLock.current = true;

    setBusy(true);
    setDeleteError("");
    setActionError("");
    setMessage("");

    try {
      const deleted =
        await deleteDestination(deleteTarget.id);

      if (deleted.warning) {
        setActionError(deleted.warning);
      }

      setMessage(
        `${deleteTarget.name} was deleted successfully.`
      );

      setDeleteTarget(null);

      refresh();

    } catch (error) {
      setDeleteError(error.message);
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">

      <DestinationManagementHeader
        onRefresh={refresh}
        loading={loading}
        disabled={busy}
      />

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700"
        >

          <CheckCircle
            size={20}
            className="shrink-0"
          />

          <p className="flex-1">
            {message}
          </p>

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss success message"
          >
            <X size={18} />
          </button>

        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
        >

          <AlertCircle
            size={20}
            className="shrink-0"
          />

          <p className="flex-1">
            {actionError}
          </p>

          <button
            type="button"
            onClick={() => setActionError("")}
            aria-label="Dismiss error"
          >
            <X size={18} />
          </button>

        </div>
      )}

      {loading ? (
        <DataLoader
          message="Loading destination records..."
        />
      ) : error ? (
        <DataError
          message={error}
          onRetry={refresh}
        />
      ) : (
        <>

          <DestinationManagementStats
            destinations={destinations}
          />

          <DestinationManagementFilters
            search={search}
            setSearch={setSearch}

            category={category}
            setCategory={setCategory}

            status={status}
            setStatus={setStatus}

            sort={sort}
            setSort={setSort}

            resetFilters={resetFilters}

            total={destinations.length}
            filteredCount={
              filteredDestinations.length
            }
          />

          <DestinationManagementTable
            destinations={filteredDestinations}
            busy={busy}
            onToggleStatus={handleToggleStatus}
            onToggleFeatured={handleToggleFeatured}
            onDelete={openDeleteDialog}
          />

        </>
      )}

      {deleteTarget && (
        <DestinationDeleteDialog
          key={deleteTarget.id}
          destination={deleteTarget}
          onClose={closeDeleteDialog}
          onConfirm={handleDelete}
          loading={busy}
          error={deleteError}
        />
      )}

    </div>
  );
}

export default AdminDestinations;
