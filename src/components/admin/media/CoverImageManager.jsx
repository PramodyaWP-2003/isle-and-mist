
import { useState } from "react";

import {
  Image,
  Trash2,
  CheckCircle,
} from "lucide-react";

import ImageDropzone from "./ImageDropzone";

function CoverImageManager({
  destination,
  busy,
  onUpload,
  onRemove,
}) {
  const [failedUrl, setFailedUrl] =
    useState("");

  const coverUrl =
    destination.cover_image_url;

  const managed =
    Boolean(destination.cover_image_storage_path);

  async function handleRemove() {
    const confirmed = window.confirm(
      "Remove the current destination cover image?"
    );

    if (confirmed) {
      await onRemove();
    }
  }

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">

      <div className="mb-6 flex items-start gap-3">

        <div className="rounded-xl bg-primary/10 p-3 text-primary">
          <Image size={24} />
        </div>

        <div>

          <h3 className="font-heading text-xl font-semibold text-primary">
            Cover Image
          </h3>

          <p className="mt-1 text-sm text-muted">
            Manage the main destination photograph.
          </p>

        </div>

      </div>

      <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-cream">

        <div className="text-center">

          <Image
            size={45}
            className="mx-auto mb-3 text-secondary"
          />

          <p className="text-sm text-muted">
            {coverUrl
              ? "Image preview unavailable"
              : "No cover image uploaded"}
          </p>

        </div>

        {coverUrl && failedUrl !== coverUrl && (
          <img
            src={coverUrl}
            alt={`${destination.name} cover`}
            onError={() => setFailedUrl(coverUrl)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

      </div>

      {coverUrl && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-2 text-xs text-secondary">

            <CheckCircle size={16} />

            {managed
              ? "Stored in Supabase Storage"
              : "External image URL"}

          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleRemove}
            className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600 hover:bg-red-100 disabled:opacity-50"
          >
            <Trash2 size={17} />
            Remove Cover
          </button>

        </div>
      )}

      <div className="mt-6">

        <ImageDropzone
          multiple={false}
          disabled={busy}
          onFiles={(files) =>
            onUpload(files[0])
          }
          title={
            coverUrl
              ? "Drop a new image to replace the cover"
              : "Upload a destination cover image"
          }
        />

      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Cover changes are saved immediately.
        Landscape photographs with a 16:9 aspect
        ratio are recommended.
      </p>

    </section>
  );
}

export default CoverImageManager;
