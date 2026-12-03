
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Trash2,
  AlertTriangle,
  LoaderCircle,
} from "lucide-react";

function DestinationDeleteDialog({
  destination,
  onClose,
  onConfirm,
  loading,
  error,
}) {
  const dialogRef = useRef(null);

  const [confirmation, setConfirmation] =
    useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  const confirmed =
    confirmation.trim() === destination.name;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-destination-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) {
          onClose();
        }
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          !loading
        ) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl bg-white p-0 shadow-2xl backdrop:bg-black/50"
    >

      <div className="p-6 sm:p-8">

        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <Trash2 size={30} />
        </div>

        <h2
          id="delete-destination-title"
          className="font-heading text-2xl font-semibold text-primary"
        >
          Delete Destination?
        </h2>

        <p className="mt-4 text-sm leading-relaxed text-muted">

          Are you sure you want to permanently delete{" "}

          <strong className="text-primary">
            {destination.name}
          </strong>
          ?

        </p>

        <div className="mt-5 flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">

          <AlertTriangle
            size={20}
            className="shrink-0"
          />

          <p>
            This action cannot be undone. Related gallery
            records, attractions, activities, travel tips
            and favorites may also be deleted. Existing
            saved trips may contain outdated references.
            Consider moving the destination to draft instead.
          </p>

        </div>

        <label
          htmlFor="delete-confirmation"
          className="mb-2 mt-6 block text-sm font-medium text-primary"
        >
          Type {destination.name} to confirm
        </label>

        <input
          id="delete-confirmation"
          type="text"
          value={confirmation}
          onChange={(event) =>
            setConfirmation(event.target.value)
          }
          disabled={loading}
          autoComplete="off"
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
        />

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <div className="mt-7 flex flex-wrap justify-end gap-3">

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-primary disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!confirmed || loading}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {loading ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Trash2 size={17} />
            )}

            {loading
              ? "Deleting..."
              : "Delete Destination"}

          </button>

        </div>

      </div>

    </dialog>
  );
}

export default DestinationDeleteDialog;
