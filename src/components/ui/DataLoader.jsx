import { LoaderCircle } from "lucide-react";

function DataLoader({
  message = "Loading destinations...",
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl bg-white p-8"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
        <LoaderCircle
          size={32}
          className="animate-spin text-primary motion-reduce:animate-none"
        />
      </div>

      <h3 className="font-heading text-xl font-semibold text-primary">
        Please wait
      </h3>

      <p className="text-center text-sm text-muted">
        {message}
      </p>
    </div>
  );
}

export default DataLoader;