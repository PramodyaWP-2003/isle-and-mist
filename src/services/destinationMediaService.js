
import { supabase } from "../lib/supabaseClient";

import {
  IMAGE_BUCKET,
  MAX_GALLERY_IMAGES,
} from "../data/imageConfig";

import {
  validateImageContent,
  generateImagePath,
} from "../utils/imageValidation";

async function verifyAdminAccess() {
  const { data, error } =
    await supabase.rpc("is_admin");

  if (error) {
    throw new Error(error.message);
  }

  if (data !== true) {
    throw new Error(
      "Administrator access is required."
    );
  }
}

function checkError(error) {
  if (error) {
    throw new Error(error.message);
  }
}

async function getDestination(destinationId) {
  const { data, error } = await supabase
    .from("destinations")
    .select(
      "id,name,slug,cover_image_url,cover_image_storage_path"
    )
    .eq("id", destinationId)
    .single();

  checkError(error);

  return data;
}

async function getGallery(destinationId) {
  const { data, error } = await supabase
    .from("destination_images")
    .select("*")
    .eq("destination_id", destinationId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  checkError(error);

  return data ?? [];
}

async function uploadImage(
  destinationId,
  folder,
  file
) {
  await validateImageContent(file);

  const path = generateImagePath(
    destinationId,
    folder,
    file
  );

  const { error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

  checkError(error);

  const { data } = supabase.storage
    .from(IMAGE_BUCKET)
    .getPublicUrl(path);

  return {
    path,
    url: data.publicUrl,
  };
}

// Remove only files that are no longer referenced.

async function cleanupUnusedImage(
  path,
  destinationId
) {
  if (!path) {
    return "";
  }

  if (
    !path.startsWith(`${destinationId}/`)
  ) {
    return "An unmanaged storage path was preserved.";
  }

  try {
    const publicUrl = supabase.storage
      .from(IMAGE_BUCKET)
      .getPublicUrl(path).data.publicUrl;

    const [covers, gallery] = await Promise.all([
      supabase
        .from("destinations")
        .select("id")
        .or(
          `cover_image_storage_path.eq.${path},cover_image_url.eq.${publicUrl}`
        )
        .limit(1),

      supabase
        .from("destination_images")
        .select("id")
        .or(
          `storage_path.eq.${path},image_url.eq.${publicUrl}`
        )
        .limit(1),
    ]);

    checkError(covers.error);
    checkError(gallery.error);

    if (
      covers.data.length > 0 ||
      gallery.data.length > 0
    ) {
      return "A referenced image file was preserved.";
    }

    const { error } = await supabase.storage
      .from(IMAGE_BUCKET)
      .remove([path]);

    checkError(error);

    return "";
  } catch {
    return (
      "An unused image could not be cleaned up. " +
      `Review this storage path: ${path}`
    );
  }
}

// READ: Destination and gallery information

export async function getDestinationMedia(
  destinationId
) {
  await verifyAdminAccess();

  const [destination, gallery] =
    await Promise.all([
      getDestination(destinationId),
      getGallery(destinationId),
    ]);

  return {
    destination,
    gallery,
  };
}

// COVER: Upload or replace cover image

export async function uploadDestinationCover(
  destinationId,
  file
) {
  await verifyAdminAccess();

  const destination =
    await getDestination(destinationId);

  const uploaded = await uploadImage(
    destinationId,
    "cover",
    file
  );

  let updated;

  try {
    let query = supabase
      .from("destinations")
      .update({
        cover_image_url: uploaded.url,
        cover_image_storage_path: uploaded.path,
      })
      .eq("id", destinationId);

    query = destination.cover_image_url === null
      ? query.is("cover_image_url", null)
      : query.eq(
          "cover_image_url",
          destination.cover_image_url
        );

    const { data, error } = await query
      .select()
      .single();

    checkError(error);

    updated = data;
  } catch (error) {
    const warning = await cleanupUnusedImage(
      uploaded.path,
      destinationId
    );

    throw new Error(
        [error.message, warning]
            .filter(Boolean)
            .join(" "),
        { cause: error }
    );
  }

  const warning = await cleanupUnusedImage(
    destination.cover_image_storage_path,
    destinationId
  );

  return {
    data: updated,
    warning,
  };
}

// COVER: Remove cover image

export async function removeDestinationCover(
  destinationId
) {
  await verifyAdminAccess();

  const destination =
    await getDestination(destinationId);

  let query = supabase
    .from("destinations")
    .update({
      cover_image_url: null,
      cover_image_storage_path: null,
    })
    .eq("id", destinationId);

  query = destination.cover_image_url === null
    ? query.is("cover_image_url", null)
    : query.eq(
        "cover_image_url",
        destination.cover_image_url
      );

  const { error } = await query
    .select("id")
    .single();

  checkError(error);

  const warning = await cleanupUnusedImage(
    destination.cover_image_storage_path,
    destinationId
  );

  return { warning };
}

// GALLERY: Upload a new image

export async function addDestinationGalleryImage(
  destinationId,
  file
) {
  await verifyAdminAccess();

  const destination =
    await getDestination(destinationId);

  const gallery = await getGallery(destinationId);

  if (gallery.length >= MAX_GALLERY_IMAGES) {
    throw new Error(
      `Maximum ${MAX_GALLERY_IMAGES} gallery images allowed.`
    );
  }

  const uploaded = await uploadImage(
    destinationId,
    "gallery",
    file
  );

  const nextOrder =
    gallery.reduce(
      (maximum, image) =>
        Math.max(maximum, image.sort_order),
      -1
    ) + 1;

  try {
    const { data, error } = await supabase
      .from("destination_images")
      .insert({
        destination_id: destinationId,
        image_url: uploaded.url,
        storage_path: uploaded.path,
        alt_text: `${destination.name} gallery image`,
        sort_order: nextOrder,
      })
      .select()
      .single();

    checkError(error);

    return {
      data,
      warning: "",
    };
  } catch (error) {
    const warning = await cleanupUnusedImage(
      uploaded.path,
      destinationId
    );

    throw new Error(
        [error.message, warning]
            .filter(Boolean)
            .join(" "),
        { cause: error }
    );
  }
}

// GALLERY: Update alternative text

export async function updateGalleryImageAlt(
  destinationId,
  imageId,
  altText
) {
  await verifyAdminAccess();

  const value = altText.trim();

  if (!value || value.length > 200) {
    throw new Error(
      "Enter alternative text between 1 and 200 characters."
    );
  }

  const { data, error } = await supabase
    .from("destination_images")
    .update({
      alt_text: value,
    })
    .eq("id", imageId)
    .eq("destination_id", destinationId)
    .select()
    .single();

  checkError(error);

  return {
    data,
    warning: "",
  };
}

// GALLERY: Delete image

export async function removeGalleryImage(
  destinationId,
  imageId
) {
  await verifyAdminAccess();

  const { data, error } = await supabase
    .from("destination_images")
    .delete()
    .eq("id", imageId)
    .eq("destination_id", destinationId)
    .select("storage_path")
    .single();

  checkError(error);

  const warning = await cleanupUnusedImage(
    data.storage_path,
    destinationId
  );

  return { warning };
}

// GALLERY: Change image order

export async function reorderGallery(
  destinationId,
  imageIds
) {
  await verifyAdminAccess();

  const { error } = await supabase.rpc(
    "reorder_destination_gallery",
    {
      p_destination_id: destinationId,
      p_image_ids: imageIds,
    }
  );

  checkError(error);

  return {
    warning: "",
  };
}

// DESTINATION: Remove unreferenced files
// after the destination database record is deleted.

export async function cleanupDestinationStorage(
  destinationId
) {
  await verifyAdminAccess();

  const warnings = [];

  for (const folder of ["cover", "gallery"]) {
    const files = [];
    let offset = 0;

    try {
      while (true) {
        const { data, error } =
          await supabase.storage
            .from(IMAGE_BUCKET)
            .list(
              `${destinationId}/${folder}`,
              {
                limit: 100,
                offset,
                sortBy: {
                  column: "name",
                  order: "asc",
                },
              }
            );

        checkError(error);

        files.push(...(data ?? []));

        if ((data ?? []).length < 100) {
          break;
        }

        offset += 100;
      }

      for (const file of files) {
        if (!file.id) continue;

        const warning =
          await cleanupUnusedImage(
            `${destinationId}/${folder}/${file.name}`,
            destinationId
          );

        if (warning) {
          warnings.push(warning);
        }
      }
    } catch (error) {
      warnings.push(error.message);
    }
  }

  return {
    warning: warnings.join(" "),
  };
}
