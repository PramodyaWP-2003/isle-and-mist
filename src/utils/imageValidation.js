
import {
  MAX_IMAGE_SIZE,
  ALLOWED_IMAGE_TYPES,
  IMAGE_EXTENSIONS,
} from "../data/imageConfig";

export function formatFileSize(bytes) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(
    bytes /
    (1024 * 1024)
  ).toFixed(2)} MB`;
}

export function validateImageFile(file) {
  if (!(file instanceof File)) {
    return "Please select a valid image file.";
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Only JPG, PNG and WEBP images are allowed.";
  }

  if (file.size === 0) {
    return "The selected image is empty.";
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return "Image size must not exceed 5 MB.";
  }

  return null;
}

export async function validateImageContent(file) {
  const error = validateImageFile(file);

  if (error) {
    throw new Error(error);
  }

  const bytes = new Uint8Array(
    await file.slice(0, 12).arrayBuffer()
  );

  const jpeg =
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff;

  const png =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;

  const webp =
    String.fromCharCode(...bytes.slice(0, 4)) ===
      "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) ===
      "WEBP";

  const matchesType =
    (file.type === "image/jpeg" && jpeg) ||
    (file.type === "image/png" && png) ||
    (file.type === "image/webp" && webp);

  if (!matchesType) {
    throw new Error(
      "The file content does not match its image type."
    );
  }

  let bitmap;

  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(
      "The selected image is damaged or unreadable."
    );
  }

  try {
    if (
      bitmap.width > 12000 ||
      bitmap.height > 12000 ||
      bitmap.width * bitmap.height > 40000000
    ) {
      throw new Error(
        "The image dimensions are too large."
      );
    }
  } finally {
    bitmap.close();
  }

  return true;
}

export function generateImagePath(
  destinationId,
  folder,
  file
) {
  const validId =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!validId.test(destinationId)) {
    throw new Error("Invalid destination ID.");
  }

  if (!["cover", "gallery"].includes(folder)) {
    throw new Error("Invalid image folder.");
  }

  const extension = IMAGE_EXTENSIONS[file.type];

  if (!extension) {
    throw new Error("Unsupported image type.");
  }

  return (
    `${destinationId}/${folder}/` +
    `${crypto.randomUUID()}.${extension}`
  );
}
