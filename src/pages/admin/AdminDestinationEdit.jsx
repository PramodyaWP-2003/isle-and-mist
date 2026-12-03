
import {
  useEffect,
  useState,
} from "react";

import {
  useParams,
  useNavigate,
  Link,
} from "react-router-dom";

import { ArrowLeft } from "lucide-react";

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

  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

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
    <DestinationForm
      key={id}
      mode="edit"
      initialValues={
        mapDestinationToForm(result.data)
      }
      onSubmit={handleUpdate}
    />
  );
}

export default AdminDestinationEdit;
