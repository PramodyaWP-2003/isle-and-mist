
import {
  useEffect,
  useState,
} from "react";

import {
  useParams,
  useNavigate,
  Link,
} from "react-router-dom";

import {
  ArrowLeft,
  Images,
} from "lucide-react";

import DestinationForm from "../../components/admin/destinations/DestinationForm";

import DataLoader from "../../components/ui/DataLoader";
import DataError from "../../components/ui/DataError";

import {
  getAdminDestinationById,
  updateDestination,
} from "../../services/adminDestinationService";

import {
  mapDestinationToForm,
} from "../../data/adminDestinationData";

function AdminDestinationEdit() {
  const { id } = useParams();

  const navigate = useNavigate();

  const [attempt, setAttempt] =
    useState(0);

  const [result, setResult] =
    useState(null);

  useEffect(() => {
    let active = true;

    async function loadDestination() {
      try {
        const data =
          await getAdminDestinationById(id);

        if (active) {
          setResult({
            id,
            attempt,
            data,
            error: null,
          });
        }

      } catch (error) {
        if (active) {
          setResult({
            id,
            attempt,
            data: null,
            error: error.message,
          });
        }
      }
    }

    loadDestination();

    return () => {
      active = false;
    };
  }, [id, attempt]);

  async function handleUpdate(values) {
    const destination =
      await updateDestination(id, values);

    navigate("/admin/destinations", {
      replace: true,

      state: {
        message:
          `${destination.name} was updated successfully.`,
      },
    });
  }

  const isCurrent =
    result?.id === id &&
    result?.attempt === attempt;

  if (!isCurrent) {
    return (
      <DataLoader
        message="Loading destination information..."
      />
    );
  }

  if (result.error) {
    return (
      <div className="space-y-5">

        <Link
          to="/admin/destinations"
          className="inline-flex items-center gap-2 text-sm text-secondary"
        >
          <ArrowLeft size={18} />
          Back to Destinations
        </Link>

        <DataError
          message={result.error}
          onRetry={() =>
            setAttempt((previous) => previous + 1)
          }
        />

      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5">

        <div>

          <h3 className="font-medium text-primary">
            Destination Photographs
          </h3>

          <p className="mt-1 text-sm text-muted">
            Upload cover images and manage the gallery.
            Save any information changes before leaving.
          </p>

        </div>

        <Link
          to={`/admin/destinations/${id}/media`}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-secondary"
        >
          <Images size={18} />
          Manage Images
        </Link>

      </div>

      <DestinationForm
        key={id}
        mode="edit"
        initialValues={
          mapDestinationToForm(result.data)
        }
        managedCover={
          Boolean(
            result.data.cover_image_storage_path
          )
        }
        onSubmit={handleUpdate}
      />

    </div>
  );
}

export default AdminDestinationEdit;
