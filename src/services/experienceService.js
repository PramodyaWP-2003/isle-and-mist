import { supabase } from "../lib/supabaseClient";

import { mapExperience } from
  "../utils/experienceMapper";

import { normalizeExperienceForm } from
  "../utils/experienceValidation";

import {
  validateImageContent,
  generateImagePath,
} from "../utils/imageValidation";

const IMAGE_BUCKET = "experience-images";

const PAGE_SIZE = 100;

const EXPERIENCE_SELECT = `
  *,
  experience_activities (
    id,
    name,
    sort_order
  ),
  experience_tips (
    id,
    tip,
    sort_order
  ),
  experience_destinations (
    destination_id,
    sort_order,
    destinations (*)
  )
`;

// =============================================
// 01. ERROR HANDLING
// =============================================

function checkError(error) {
  if (!error) return;

  if (error.code === "23505") {
    throw new Error(
      "A duplicate record exists. Check the experience slug and related information.",
      { cause: error }
    );
  }

  if (error.code === "23503") {
    throw new Error(
      "A related destination or database record no longer exists.",
      { cause: error }
    );
  }

  if (error.code === "42501") {
    throw new Error(
      "You do not have permission to perform this operation.",
      { cause: error }
    );
  }

  throw new Error(
    error.message || "Database operation failed.",
    { cause: error }
  );
}

// =============================================
// 02. ADMINISTRATOR ACCESS
// =============================================

async function verifyAdminAccess() {
  const { data, error } =
    await supabase.rpc("is_admin");

  checkError(error);

  if (data !== true) {
    throw new Error(
      "Administrator access required."
    );
  }
}

// =============================================
// 03. PAGINATED DATABASE QUERIES
// =============================================

async function fetchExperienceRows(
  admin = false
) {
  const rows = [];

  let offset = 0;

  while (true) {
    let query = supabase
      .from("experiences")
      .select(EXPERIENCE_SELECT);

    if (!admin) {
      query = query.eq(
        "status",
        "published"
      );
    }

    const { data, error } = await query
      .order("title", { ascending: true })
      .order("id", { ascending: true })
      .range(
        offset,
        offset + PAGE_SIZE - 1
      );

    checkError(error);

    const page = data ?? [];

    rows.push(...page);

    if (page.length < PAGE_SIZE) {
      break;
    }

    offset += PAGE_SIZE;
  }

  return rows.map(
    (row) => mapExperience(row, admin)
  );
}

// =============================================
// 04. PUBLIC EXPERIENCES
// =============================================

export async function getExperiences() {
  return fetchExperienceRows(false);
}

// =============================================
// 05. FEATURED EXPERIENCES
// =============================================

export async function getFeaturedExperiences(
  limit = 6
) {
  const safeLimit = Math.min(
    30,
    Math.max(
      1,
      Math.trunc(Number(limit) || 6)
    )
  );

  const { data, error } = await supabase
    .from("experiences")
    .select(EXPERIENCE_SELECT)
    .eq("status", "published")
    .eq("featured", true)
    .order("title", { ascending: true })
    .order("id", { ascending: true })
    .limit(safeLimit);

  checkError(error);

  return (data ?? []).map(
    (row) => mapExperience(row)
  );
}

// =============================================
// 06. GET EXPERIENCE BY SLUG
// =============================================

export async function getExperienceBySlug(
  slug
) {
  const normalizedSlug =
    String(slug ?? "").trim().toLowerCase();

  if (
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(
      normalizedSlug
    ) ||
    normalizedSlug.length > 120
  ) {
    return null;
  }

  const { data, error } = await supabase
    .from("experiences")
    .select(EXPERIENCE_SELECT)
    .eq("slug", normalizedSlug)
    .eq("status", "published")
    .maybeSingle();

  checkError(error);

  return data
    ? mapExperience(data)
    : null;
}

// =============================================
// 07. ADMINISTRATOR EXPERIENCE LIST
// =============================================

export async function getAdminExperiences() {
  await verifyAdminAccess();

  return fetchExperienceRows(true);
}

// =============================================
// 08. DESTINATION OPTIONS
// =============================================

export async function
getExperienceDestinationOptions() {
  await verifyAdminAccess();

  const destinations = [];

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("destinations")
      .select(
        "id, slug, name, category, status"
      )
      .order("name", { ascending: true })
      .order("id", { ascending: true })
      .range(
        offset,
        offset + PAGE_SIZE - 1
      );

    checkError(error);

    const page = data ?? [];

    destinations.push(...page);

    if (page.length < PAGE_SIZE) {
      break;
    }

    offset += PAGE_SIZE;
  }

  return destinations;
}

// =============================================
// 09. CREATE OR UPDATE EXPERIENCE
// =============================================

export async function saveExperience(
  id,
  formValues
) {
  await verifyAdminAccess();

  const normalized =
    normalizeExperienceForm(formValues);

  const { data, error } = await supabase.rpc(
    "save_experience",
    {
      p_id: id || null,

      p_values: normalized.values,

      p_activities: normalized.activities,

      p_tips: normalized.tips,

      p_destination_ids:
        normalized.destinationIds,
    }
  );

  checkError(error);

  if (!data) {
    throw new Error(
      "The experience could not be saved."
    );
  }

  return data;
}

// =============================================
// 10. UPDATE PUBLICATION STATUS
// =============================================

export async function updateExperienceStatus(
  id,
  status
) {
  await verifyAdminAccess();

  if (!["draft", "published"].includes(status)) {
    throw new Error(
      "Invalid publication status."
    );
  }

  const { data, error } = await supabase
    .from("experiences")
    .update({ status })
    .eq("id", id)
    .select("id, status")
    .single();

  checkError(error);

  return data;
}

// =============================================
// 11. UPDATE FEATURED STATUS
// =============================================

export async function updateExperienceFeatured(
  id,
  featured
) {
  await verifyAdminAccess();

  if (typeof featured !== "boolean") {
    throw new Error(
      "Invalid featured status."
    );
  }

  const { data, error } = await supabase
    .from("experiences")
    .update({ featured })
    .eq("id", id)
    .select("id, featured")
    .single();

  checkError(error);

  return data;
}

// =============================================
// 12. GET EXISTING COVER INFORMATION
// =============================================

async function getCoverInformation(id) {
  const { data, error } = await supabase
    .from("experiences")
    .select(
      "id, cover_image_url, cover_image_storage_path"
    )
    .eq("id", id)
    .single();

  checkError(error);

  return data;
}

// =============================================
// 13. REMOVE UNUSED STORAGE IMAGE
// =============================================

async function cleanupUnusedCover(
  experienceId,
  path
) {
  if (!path) {
    return null;
  }

  const expectedPrefix =
    `${experienceId}/cover/`;

  if (!path.startsWith(expectedPrefix)) {
    return (
      "Storage cleanup skipped because " +
      "the image path is invalid."
    );
  }

  try {
    const { data: publicImage } = supabase
      .storage
      .from(IMAGE_BUCKET)
      .getPublicUrl(path);

    const [
      pathReferences,
      urlReferences,
    ] = await Promise.all([
      supabase
        .from("experiences")
        .select("id")
        .eq("cover_image_storage_path", path)
        .limit(1),

      supabase
        .from("experiences")
        .select("id")
        .eq(
          "cover_image_url",
          publicImage.publicUrl
        )
        .limit(1),
    ]);

    checkError(pathReferences.error);

    checkError(urlReferences.error);

    if (
      pathReferences.data?.length ||
      urlReferences.data?.length
    ) {
      return null;
    }

    const { error } = await supabase
      .storage
      .from(IMAGE_BUCKET)
      .remove([path]);

    checkError(error);

    return null;

  } catch (error) {
    return (
      "Storage cleanup warning: " +
      error.message
    );
  }
}

// =============================================
// 14. UPLOAD OR REPLACE COVER IMAGE
// =============================================

export async function uploadExperienceCover(
  id,
  file
) {
  await verifyAdminAccess();

  await validateImageContent(file);

  const previous =
    await getCoverInformation(id);

  const path = generateImagePath(
    id,
    "cover",
    file
  );

  const { error: uploadError } =
    await supabase.storage
      .from(IMAGE_BUCKET)
      .upload(path, file, {
        cacheControl: "3600",

        contentType: file.type,

        upsert: false,
      });

  checkError(uploadError);

  const { data: publicImage } = supabase
    .storage
    .from(IMAGE_BUCKET)
    .getPublicUrl(path);

  try {
    let query = supabase
      .from("experiences")
      .update({
        cover_image_url:
          publicImage.publicUrl,

        cover_image_storage_path: path,
      })
      .eq("id", id);

    // Avoid overwriting a concurrent image update.

    query = previous.cover_image_storage_path
      ? query.eq(
          "cover_image_storage_path",
          previous.cover_image_storage_path
        )
      : query.is(
          "cover_image_storage_path",
          null
        );

    query = previous.cover_image_url
      ? query.eq(
          "cover_image_url",
          previous.cover_image_url
        )
      : query.is(
          "cover_image_url",
          null
        );

    const { data, error } = await query
      .select(
        "id, cover_image_url, cover_image_storage_path"
      )
      .maybeSingle();

    checkError(error);

    if (!data) {
      throw new Error(
        "The cover image changed during upload. Refresh and try again."
      );
    }

  } catch (error) {
    const warning =
      await cleanupUnusedCover(id, path);

    throw new Error(
      [error.message, warning]
        .filter(Boolean)
        .join(" "),
      { cause: error }
    );
  }

  const warning = await cleanupUnusedCover(
    id,
    previous.cover_image_storage_path
  );

  return {
    url: publicImage.publicUrl,

    storagePath: path,

    warning,
  };
}

// =============================================
// 15. REMOVE COVER IMAGE
// =============================================

export async function removeExperienceCover(
  id
) {
  await verifyAdminAccess();

  const previous =
    await getCoverInformation(id);

  let query = supabase
    .from("experiences")
    .update({
      cover_image_url: null,

      cover_image_storage_path: null,
    })
    .eq("id", id);

  query = previous.cover_image_storage_path
    ? query.eq(
        "cover_image_storage_path",
        previous.cover_image_storage_path
      )
    : query.is(
        "cover_image_storage_path",
        null
      );

  query = previous.cover_image_url
    ? query.eq(
        "cover_image_url",
        previous.cover_image_url
      )
    : query.is(
        "cover_image_url",
        null
      );

  const { data, error } = await query
    .select("id")
    .maybeSingle();

  checkError(error);

  if (!data) {
    throw new Error(
      "The cover image changed. Refresh and try again."
    );
  }

  const warning = await cleanupUnusedCover(
    id,
    previous.cover_image_storage_path
  );

  return { warning };
}

// =============================================
// 16. DELETE EXPERIENCE
// =============================================

export async function deleteExperience(id) {
  await verifyAdminAccess();

  const { data, error } = await supabase
    .from("experiences")
    .delete()
    .eq("id", id)
    .select(
      "id, cover_image_storage_path"
    )
    .single();

  checkError(error);

  const warning = await cleanupUnusedCover(
    id,
    data.cover_image_storage_path
  );

  return { warning };
}
