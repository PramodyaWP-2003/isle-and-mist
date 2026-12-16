
import { useState } from "react";

import {
  Image,
  ArrowUp,
  ArrowDown,
  Trash2,
  Save,
} from "lucide-react";

function GalleryImageCard({
  image,
  index,
  total,
  busy,
  onMove,
  onSaveAlt,
  onDelete,
}) {
  const [altText, setAltText] =
    useState(image.alt_text ?? "");

  const [failed, setFailed] =
    useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Permanently remove this gallery image?"
    );

    if (confirmed) {
      await onDelete(image.id);
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white">

      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-cream">

        <Image
          size={32}
          className="text-secondary"
        />

        {!failed && (
          <img
            src={image.image_url}
            alt={image.alt_text || "Destination gallery"}
            loading="lazy"
            onError={() => setFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        <span className="absolute left-3 top-3 rounded-lg bg-black/60 px-3 py-1.5 text-xs text-white">
          Image {String(index + 1).padStart(2, "0")}
        </span>

      </div>

      <div className="space-y-4 p-4">

        <div>

          <label
            htmlFor={`alt-${image.id}`}
            className="mb-2 block text-xs font-medium text-primary"
          >
            Alternative Text
          </label>

          <input
            id={`alt-${image.id}`}
            value={altText}
            onChange={(event) =>
              setAltText(event.target.value)
            }
            maxLength={200}
            disabled={busy}
            placeholder="Describe this image"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-secondary"
          />

          <button
            type="button"
            disabled={
              busy ||
              !altText.trim() ||
              altText.trim() === image.alt_text
            }
            onClick={() =>
              onSaveAlt(image.id, altText)
            }
            className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-secondary disabled:opacity-40"
          >
            <Save size={14} />
            Save Description
          </button>

        </div>

        <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-3">

          <div className="flex gap-2">

            <button
              type="button"
              disabled={busy || index === 0}
              onClick={() => onMove(index, -1)}
              aria-label="Move image earlier"
              title="Move earlier"
              className="rounded-lg bg-cream p-2 text-primary disabled:opacity-30"
            >
              <ArrowUp size={17} />
            </button>

            <button
              type="button"
              disabled={
                busy || index === total - 1
              }
              onClick={() => onMove(index, 1)}
              aria-label="Move image later"
              title="Move later"
              className="rounded-lg bg-cream p-2 text-primary disabled:opacity-30"
            >
              <ArrowDown size={17} />
            </button>

          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleDelete}
            aria-label="Delete gallery image"
            title="Delete image"
            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
          >
            <Trash2 size={17} />
          </button>

        </div>

      </div>

    </article>
  );
}

export default GalleryImageCard;
