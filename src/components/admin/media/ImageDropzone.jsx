
import {
  useRef,
  useState,
} from "react";

import {
  UploadCloud,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  IMAGE_ACCEPT,
} from "../../../data/imageConfig";

import {
  validateImageFile,
} from "../../../utils/imageValidation";

function ImageDropzone({
  onFiles,
  multiple = false,
  disabled = false,
  loading = false,
  title = "Drag and drop your images here",
}) {
  const inputRef = useRef(null);

  const [dragging, setDragging] =
    useState(false);

  const [error, setError] =
    useState("");

  const unavailable = disabled || loading;

  async function processFiles(fileList) {
    if (unavailable) return;

    setError("");

    const files = Array.from(fileList ?? []);

    if (files.length === 0) return;

    if (!multiple && files.length > 1) {
      setError("Please select only one image.");
      return;
    }

    for (const file of files) {
      const validationError =
        validateImageFile(file);

      if (validationError) {
        setError(
          `${file.name}: ${validationError}`
        );

        return;
      }
    }

    try {
      await onFiles(files);
    } catch (error) {
      setError(
        error.message || "Image upload failed."
      );
    }
  }

  function handleDrop(event) {
    event.preventDefault();

    setDragging(false);

    if (!unavailable) {
      processFiles(event.dataTransfer.files);
    }
  }

  return (
    <div className="space-y-3">

      <div
        onDragOver={(event) => {
          event.preventDefault();

          if (!unavailable) {
            setDragging(true);
          }
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed p-8 text-center transition sm:p-10 ${
          dragging
            ? "border-primary bg-primary/10"
            : "border-secondary/30 bg-cream/50"
        } ${unavailable ? "opacity-60" : ""}`}
      >

        <input
          ref={inputRef}
          type="file"
          accept={IMAGE_ACCEPT}
          multiple={multiple}
          disabled={unavailable}
          className="hidden"
          onChange={(event) => {
            const files = Array.from(
              event.target.files ?? []
            );

            event.target.value = "";

            processFiles(files);
          }}
        />

        {loading ? (
          <LoaderCircle
            size={42}
            className="mx-auto mb-4 animate-spin text-secondary motion-reduce:animate-none"
          />
        ) : (
          <UploadCloud
            size={42}
            className="mx-auto mb-4 text-secondary"
          />
        )}

        <h4 className="font-medium text-primary">
          {loading ? "Processing images..." : title}
        </h4>

        <p className="mt-2 text-sm text-muted">
          Or select files from your computer.
        </p>

        <button
          type="button"
          disabled={unavailable}
          onClick={() => inputRef.current?.click()}
          className="mt-5 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {multiple ? "Browse Files" : "Browse Image"}
        </button>

        <p className="mt-4 text-xs text-muted">
          JPG, PNG, WEBP — Maximum 5 MB per image
        </p>

      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
          />

          {error}
        </div>
      )}

    </div>
  );
}

export default ImageDropzone;
