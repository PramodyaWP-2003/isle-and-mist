import { AlertCircle, RefreshCw } from "lucide-react";

function DataError({
  message = "Unable to load information.",
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-red-100 bg-white p-8 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
        <AlertCircle
          size={32}
          className="text-red-500"
        />
      </div>

      <h3 className="font-heading text-xl font-semibold text-primary">
        Something went wrong
      </h3>

      <p className="max-w-md text-sm text-muted">
        {message}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white transition hover:bg-secondary"
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      )}
    </div>
  );
}

export default DataError;