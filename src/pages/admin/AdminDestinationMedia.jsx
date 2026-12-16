
import {
  useEffect,
  useState,
  useRef,
} from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  Images,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import CoverImageManager from "../../components/admin/media/CoverImageManager";

import DestinationGalleryManager from "../../components/admin/media/DestinationGalleryManager";

import DataLoader from "../../components/ui/DataLoader";
import DataError from "../../components/ui/DataError";

import {
  getDestinationMedia,
  uploadDestinationCover,
  removeDestinationCover,
  addDestinationGalleryImage,
  updateGalleryImageAlt,
  removeGalleryImage,
  reorderGallery,
} from "../../services/destinationMediaService";

function DestinationMediaContent({ id }) {
  const [attempt, setAttempt] =
    useState(0);

  const [result, setResult] =
    useState(null);

  const [busy, setBusy] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [warning, setWarning] =
    useState("");

  const operationLock = useRef(false);

  useEffect(() => {
    let active = true;

    async function loadMedia() {
      try {
        const data =
          await getDestinationMedia(id);

        if (active) {
          setResult({
            attempt,
            data,
            error: null,
          });
        }
      } catch (error) {
        if (active) {
          setResult({
            attempt,
            data: null,
            error: error.message,
          });
        }
      }
    }

    loadMedia();

    return () => {
      active = false;
    };
  }, [id, attempt]);

  function refresh() {
    setAttempt((previous) => previous + 1);
  }

  async function runAction(
    action,
    successMessage
  ) {
    if (operationLock.current) return;

    operationLock.current = true;

    setBusy(true);
    setMessage("");
    setActionError("");
    setWarning("");

    try {
      const response = await action();

      setMessage(
        response?.message || successMessage
      );

      setWarning(response?.warning || "");

    } catch (error) {
      setActionError(error.message);
    } finally {
      refresh();

      operationLock.current = false;

      setBusy(false);
    }
  }

  function handleCoverUpload(file) {
    return runAction(
      () => uploadDestinationCover(id, file),
      "Cover image saved successfully."
    );
  }

  function handleCoverRemove() {
    return runAction(
      () => removeDestinationCover(id),
      "Cover image removed successfully."
    );
  }

  function handleGalleryUpload(files) {
    return runAction(async () => {
      let uploaded = 0;

      const failures = [];

      for (const file of files) {
        try {
          await addDestinationGalleryImage(
            id,
            file
          );

          uploaded += 1;

        } catch (error) {
          failures.push(
            `${file.name}: ${error.message}`
          );
        }
      }

      if (uploaded === 0) {
        throw new Error(failures.join(" "));
      }

      return {
        message:
          `${uploaded} gallery image(s) uploaded.`,
        warning: failures.join(" "),
      };

    }, "Gallery updated successfully.");
  }

  function handleSaveAlt(imageId, altText) {
    return runAction(
      () =>
        updateGalleryImageAlt(
          id,
          imageId,
          altText
        ),
      "Image description updated."
    );
  }

  function handleGalleryDelete(imageId) {
    return runAction(
      () => removeGalleryImage(id, imageId),
      "Gallery image removed."
    );
  }

  function handleReorder(imageIds) {
    return runAction(
      () => reorderGallery(id, imageIds),
      "Gallery order updated."
    );
  }

  const current =
    result?.attempt === attempt;

  return (
    <div className="space-y-6">

      <Link
        to="/admin/destinations"
        className="inline-flex items-center gap-2 text-sm font-medium text-secondary hover:text-primary"
      >
        <ArrowLeft size={18} />
        Back to Destinations
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <div className="mb-2 flex items-center gap-2 text-sm text-secondary">
            <Images size={18} />
            Destination Media
          </div>

          <h2 className="font-heading text-3xl font-semibold text-primary">
            Media Management
          </h2>

          <p className="mt-2 text-sm text-muted">
            Manage cover images and destination galleries.
          </p>

        </div>

        <button
          type="button"
          disabled={busy || !current}
          onClick={refresh}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-primary disabled:opacity-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {message && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle
            size={20}
            className="shrink-0"
          />

          {message}
        </div>
      )}

      {warning && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-800"
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />

          {warning}
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />

          {actionError}
        </div>
      )}

      {busy && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl bg-primary/10 p-4 text-sm text-primary"
        >
          <LoaderCircle
            size={20}
            className="animate-spin motion-reduce:animate-none"
          />

          Processing media. Please wait...
        </div>
      )}

      {!current ? (
        <DataLoader
          message="Loading destination media..."
        />
      ) : result.error ? (
        <DataError
          message={result.error}
          onRetry={refresh}
        />
      ) : (
        <>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary p-5 text-white">

            <div>

              <p className="text-xs text-white/70">
                Selected Destination
              </p>

              <h3 className="mt-1 font-heading text-2xl">
                {result.data.destination.name}
              </h3>

            </div>

            <Link
              to={`/admin/destinations/${id}/edit`}
              className="rounded-xl border border-white/30 px-4 py-2.5 text-sm hover:bg-white/10"
            >
              Edit Information
            </Link>

          </div>

          <CoverImageManager
            destination={result.data.destination}
            busy={busy}
            onUpload={handleCoverUpload}
            onRemove={handleCoverRemove}
          />

          <DestinationGalleryManager
            gallery={result.data.gallery}
            busy={busy}
            onUpload={handleGalleryUpload}
            onSaveAlt={handleSaveAlt}
            onDelete={handleGalleryDelete}
            onReorder={handleReorder}
          />

        </>
      )}

    </div>
  );
}

function AdminDestinationMedia() {
  const { id } = useParams();

  return (
    <DestinationMediaContent
      key={id}
      id={id}
    />
  );
}

export default AdminDestinationMedia;
