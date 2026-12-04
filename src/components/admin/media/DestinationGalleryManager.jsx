
import {
  Images,
  Image,
} from "lucide-react";

import ImageDropzone from "./ImageDropzone";
import GalleryImageCard from "./GalleryImageCard";

import {
  MAX_GALLERY_IMAGES,
} from "../../../data/imageConfig";

function DestinationGalleryManager({
  gallery = [],
  busy,
  onUpload,
  onSaveAlt,
  onDelete,
  onReorder,
}) {
  const remaining =
    MAX_GALLERY_IMAGES - gallery.length;

  async function handleUpload(files) {
    if (files.length > remaining) {
      throw new Error(
        `You can upload only ${remaining} more images.`
      );
    }

    await onUpload(files);
  }

  async function handleMove(index, direction) {
    const nextIndex = index + direction;

    if (
      nextIndex < 0 ||
      nextIndex >= gallery.length
    ) {
      return;
    }

    const reordered = [...gallery];

    [
      reordered[index],
      reordered[nextIndex],
    ] = [
      reordered[nextIndex],
      reordered[index],
    ];

    await onReorder(
      reordered.map((image) => image.id)
    );
  }

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">

        <div className="flex items-start gap-3">

          <div className="rounded-xl bg-primary/10 p-3 text-primary">
            <Images size={24} />
          </div>

          <div>

            <h3 className="font-heading text-xl font-semibold text-primary">
              Destination Gallery
            </h3>

            <p className="mt-1 text-sm text-muted">
              Upload and organize destination photographs.
            </p>

          </div>

        </div>

        <span className="rounded-full bg-cream px-4 py-2 text-xs font-medium text-primary">
          {gallery.length}/{MAX_GALLERY_IMAGES} images
        </span>

      </div>

      <ImageDropzone
        multiple
        disabled={busy || remaining <= 0}
        onFiles={handleUpload}
        title={
          remaining <= 0
            ? "Gallery image limit reached"
            : "Drag and drop gallery images here"
        }
      />

      {gallery.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-cream/50 px-5 py-10 text-center">

          <Image
            size={40}
            className="mx-auto mb-3 text-secondary"
          />

          <h4 className="font-medium text-primary">
            No Gallery Images
          </h4>

          <p className="mt-2 text-sm text-muted">
            Upload photographs to create the destination gallery.
          </p>

        </div>
      ) : (
        <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

          {gallery.map((image, index) => (
            <GalleryImageCard
              key={`${image.id}-${image.alt_text}`}
              image={image}
              index={index}
              total={gallery.length}
              busy={busy}
              onMove={handleMove}
              onSaveAlt={onSaveAlt}
              onDelete={onDelete}
            />
          ))}

        </div>
      )}

      <p className="mt-5 text-xs leading-relaxed text-muted">
        Use the arrow buttons to change image order.
        All changes are saved immediately.
        Alternative text helps improve accessibility.
      </p>

    </section>
  );
}

export default DestinationGalleryManager;
