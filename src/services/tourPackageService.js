import { supabase } from
  "../lib/supabaseClient";

import { mapTourPackage } from
  "../utils/tourPackageMapper";

import { normalizeTourPackageForm } from
  "../utils/tourPackageValidation";

import {
  validateImageContent,
  generateImagePath,
} from "../utils/imageValidation";


const IMAGE_BUCKET =
  "tour-package-images";

const PAGE_SIZE = 100;


const PACKAGE_SELECT = `
  *,

  tour_package_highlights (
    id,
    highlight,
    sort_order
  ),

  tour_package_itinerary (
    id,
    day_number,
    title,
    description
  ),

  tour_package_inclusions (
    id,
    service,
    sort_order
  ),

  tour_package_exclusions (
    id,
    service,
    sort_order
  ),

  tour_package_destinations (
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
      "A duplicate record exists. Check the package slug and related information.",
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

  if (error.code === "23514") {
    throw new Error(
      "One or more package values violate database validation rules.",
      { cause: error }
    );
  }

  throw new Error(
    error.message ||
      "Tour package operation failed.",
    { cause: error }
  );
}


// =============================================
// 02. VERIFY ADMINISTRATOR ACCESS
// =============================================

async function verifyAdminAccess() {
  const { data, error } =
    await supabase.rpc(
      "is_admin"
    );

  checkError(error);

  if (data !== true) {
    throw new Error(
      "Administrator access required."
    );
  }
}


// =============================================
// 03. FETCH PAGINATED PACKAGES
// =============================================

async function fetchPackageRows(
  admin = false
) {
  const rows = [];

  let offset = 0;

  while (true) {
    let query = supabase
      .from("tour_packages")
      .select(PACKAGE_SELECT);

    if (!admin) {
      query = query.eq(
        "status",
        "published"
      );
    }

    const { data, error } =
      await query
        .order("title", {
          ascending: true,
        })
        .order("id", {
          ascending: true,
        })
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
    (row) =>
      mapTourPackage(row, admin)
  );
}


// =============================================
// 04. GET PUBLIC TOUR PACKAGES
// =============================================

export async function getTourPackages() {
  return fetchPackageRows(false);
}


// =============================================
// 05. GET FEATURED TOUR PACKAGES
// =============================================

export async function getFeaturedTourPackages(
  limit = 4
) {
  const safeLimit = Math.min(
    30,

    Math.max(
      1,
      Math.trunc(
        Number(limit) || 4
      )
    )
  );

  const { data, error } =
    await supabase
      .from("tour_packages")
      .select(PACKAGE_SELECT)
      .eq("status", "published")
      .eq("featured", true)
      .order("title", {
        ascending: true,
      })
      .order("id", {
        ascending: true,
      })
      .limit(safeLimit);

  checkError(error);

  return (data ?? []).map(
    (row) =>
      mapTourPackage(row)
  );
}


// =============================================
// 06. GET PACKAGE BY SLUG
// =============================================

export async function getTourPackageBySlug(
  slug
) {
  const normalizedSlug =
    String(slug ?? "")
      .trim()
      .toLowerCase();

  if (
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(
      normalizedSlug
    ) ||
    normalizedSlug.length > 120
  ) {
    return null;
  }

  const { data, error } =
    await supabase
      .from("tour_packages")
      .select(PACKAGE_SELECT)
      .eq("slug", normalizedSlug)
      .eq("status", "published")
      .maybeSingle();

  checkError(error);

  return data
    ? mapTourPackage(data)
    : null;
}


// =============================================
// 07. GET ALL ADMIN PACKAGES
// =============================================

export async function getAdminTourPackages() {
  await verifyAdminAccess();

  return fetchPackageRows(true);
}


// =============================================
// 08. GET ADMIN PACKAGE BY ID
// =============================================

export async function getAdminTourPackageById(
  id
) {
  await verifyAdminAccess();

  const { data, error } =
    await supabase
      .from("tour_packages")
      .select(PACKAGE_SELECT)
      .eq("id", id)
      .single();

  checkError(error);

  return mapTourPackage(
    data,
    true
  );
}


// =============================================
// 09. GET DESTINATION OPTIONS
// =============================================

export async function
getTourPackageDestinationOptions() {
  await verifyAdminAccess();

  const destinations = [];

  let offset = 0;

  while (true) {
    const { data, error } =
      await supabase
        .from("destinations")
        .select(
          "id, slug, name, category, status"
        )
        .order("name", {
          ascending: true,
        })
        .order("id", {
          ascending: true,
        })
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
// 10. CREATE OR UPDATE TOUR PACKAGE
// =============================================

export async function saveTourPackage(
  id,
  formValues
) {
  await verifyAdminAccess();

  const normalized =
    normalizeTourPackageForm(
      formValues
    );

  const { data, error } =
    await supabase.rpc(
      "save_tour_package",
      {
        p_id: id || null,

        p_values:
          normalized.values,

        p_highlights:
          normalized.highlights,

        p_itinerary:
          normalized.itinerary,

        p_inclusions:
          normalized.inclusions,

        p_exclusions:
          normalized.exclusions,

        p_destination_ids:
          normalized.destinationIds,
      }
    );

  checkError(error);

  if (!data) {
    throw new Error(
      "The tour package could not be saved."
    );
  }

  return data;
}


// =============================================
// 11. CONVERT PACKAGE TO FORM VALUES
// =============================================

export function
getTourPackageFormValues(tourPackage) {
  if (!tourPackage) {
    throw new Error(
      "Tour package information is required."
    );
  }

  function optionalText(value) {
    return value === "Not specified"
      ? ""
      : value || "";
  }

  return {
    title: tourPackage.title,

    slug: tourPackage.slug,

    category: tourPackage.category,

    description:
      tourPackage.description,

    overview:
      tourPackage.overview || "",

    price: tourPackage.price,

    days: tourPackage.days,

    nights: tourPackage.nights,

    group_size: optionalText(
      tourPackage.groupSize
    ),

    difficulty: optionalText(
      tourPackage.difficulty
    ),

    best_time: optionalText(
      tourPackage.bestTime
    ),

    locations:
      tourPackage.locations ?? [],

    highlights:
      tourPackage.highlights ?? [],

    itinerary:
      tourPackage.itinerary ?? [],

    inclusions:
      tourPackage.included ?? [],

    exclusions:
      tourPackage.excluded ?? [],

    destinationIds:
      tourPackage.destinationIds ?? [],

    featured:
      tourPackage.featured === true,

    status:
      tourPackage.status || "draft",
  };
}


// =============================================
// 12. UPDATE PUBLICATION STATUS
// =============================================

export async function updateTourPackageStatus(
  id,
  status
) {
  await verifyAdminAccess();

  if (
    !["draft", "published"].includes(
      status
    )
  ) {
    throw new Error(
      "Invalid publication status."
    );
  }


  // Unpublishing does not require
  // rewriting related package content.

  if (status === "draft") {
    const { data, error } =
      await supabase
        .from("tour_packages")
        .update({
          status: "draft",
        })
        .eq("id", id)
        .select("id, status")
        .single();

    checkError(error);

    return data;
  }


  // Publishing must use the atomic RPC
  // so all publication rules are checked.

  const tourPackage =
    await getAdminTourPackageById(
      id
    );

  const formValues =
    getTourPackageFormValues(
      tourPackage
    );

  const savedId =
    await saveTourPackage(
      id,
      {
        ...formValues,

        status: "published",
      }
    );

  return {
    id: savedId,

    status: "published",
  };
}


// =============================================
// 13. UPDATE FEATURED STATUS
// =============================================

export async function updateTourPackageFeatured(
  id,
  featured
) {
  await verifyAdminAccess();

  if (
    typeof featured !== "boolean"
  ) {
    throw new Error(
      "Invalid featured status."
    );
  }

  const { data, error } =
    await supabase
      .from("tour_packages")
      .update({ featured })
      .eq("id", id)
      .select("id, featured")
      .single();

  checkError(error);

  return data;
}


// =============================================
// 14. GET EXISTING COVER INFORMATION
// =============================================

async function getCoverInformation(
  id
) {
  const { data, error } =
    await supabase
      .from("tour_packages")
      .select(
        "id, cover_image_url, cover_image_storage_path"
      )
      .eq("id", id)
      .single();

  checkError(error);

  return data;
}


// =============================================
// 15. CLEAN UP UNUSED COVER IMAGE
// =============================================

async function cleanupUnusedCover(
  packageId,
  path
) {
  if (!path) {
    return null;
  }

  const expectedPrefix =
    `${packageId}/cover/`;

  if (
    !path.startsWith(
      expectedPrefix
    )
  ) {
    return (
      "Storage cleanup skipped because " +
      "the image path is invalid."
    );
  }

  try {
    const { data: publicImage } =
      supabase.storage
        .from(IMAGE_BUCKET)
        .getPublicUrl(path);


    // Check whether another package
    // still references this image.

    const [
      pathReferences,
      urlReferences,
    ] = await Promise.all([

      supabase
        .from("tour_packages")
        .select("id")
        .eq(
          "cover_image_storage_path",
          path
        )
        .limit(1),

      supabase
        .from("tour_packages")
        .select("id")
        .eq(
          "cover_image_url",
          publicImage.publicUrl
        )
        .limit(1),

    ]);

    checkError(
      pathReferences.error
    );

    checkError(
      urlReferences.error
    );

    if (
      pathReferences.data?.length ||
      urlReferences.data?.length
    ) {
      return null;
    }

    const { error } =
      await supabase.storage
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
// 16. UPLOAD OR REPLACE COVER IMAGE
// =============================================

export async function uploadTourPackageCover(
  id,
  file
) {
  await verifyAdminAccess();

  await validateImageContent(
    file
  );

  const previous =
    await getCoverInformation(
      id
    );

  const path =
    generateImagePath(
      id,
      "cover",
      file
    );


  // Upload new image.

  const { error: uploadError } =
    await supabase.storage
      .from(IMAGE_BUCKET)
      .upload(
        path,
        file,
        {
          cacheControl: "3600",

          contentType: file.type,

          upsert: false,
        }
      );

  checkError(uploadError);


  // Generate public image URL.

  const { data: publicImage } =
    supabase.storage
      .from(IMAGE_BUCKET)
      .getPublicUrl(path);


  // Update database image reference.

  try {
    let query = supabase
      .from("tour_packages")
      .update({
        cover_image_url:
          publicImage.publicUrl,

        cover_image_storage_path:
          path,
      })
      .eq("id", id);


    // Prevent overwriting concurrent
    // image changes.

    query =
      previous.cover_image_storage_path

        ? query.eq(
            "cover_image_storage_path",
            previous.cover_image_storage_path
          )

        : query.is(
            "cover_image_storage_path",
            null
          );


    query =
      previous.cover_image_url

        ? query.eq(
            "cover_image_url",
            previous.cover_image_url
          )

        : query.is(
            "cover_image_url",
            null
          );


    const { data, error } =
      await query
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
      await cleanupUnusedCover(
        id,
        path
      );

    throw new Error(
      [error.message, warning]
        .filter(Boolean)
        .join(" "),

      { cause: error }
    );
  }


  // Remove previous image only
  // after the database update succeeds.

  const warning =
    await cleanupUnusedCover(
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
// 17. REMOVE COVER IMAGE
// =============================================

export async function removeTourPackageCover(
  id
) {
  await verifyAdminAccess();

  const previous =
    await getCoverInformation(
      id
    );

  let query = supabase
    .from("tour_packages")
    .update({
      cover_image_url: null,

      cover_image_storage_path:
        null,
    })
    .eq("id", id);


  query =
    previous.cover_image_storage_path

      ? query.eq(
          "cover_image_storage_path",
          previous.cover_image_storage_path
        )

      : query.is(
          "cover_image_storage_path",
          null
        );


  query =
    previous.cover_image_url

      ? query.eq(
          "cover_image_url",
          previous.cover_image_url
        )

      : query.is(
          "cover_image_url",
          null
        );


  const { data, error } =
    await query
      .select("id")
      .maybeSingle();

  checkError(error);

  if (!data) {
    throw new Error(
      "The cover image changed. Refresh and try again."
    );
  }


  const warning =
    await cleanupUnusedCover(
      id,
      previous.cover_image_storage_path
    );

  return { warning };
}


// =============================================
// 18. DELETE TOUR PACKAGE
// =============================================

export async function deleteTourPackage(
  id
) {
  await verifyAdminAccess();

  const { data, error } =
    await supabase
      .from("tour_packages")
      .delete()
      .eq("id", id)
      .select(
        "id, cover_image_storage_path"
      )
      .single();

  checkError(error);


  // Related database records are
  // automatically removed by CASCADE.

  const warning =
    await cleanupUnusedCover(
      id,
      data.cover_image_storage_path
    );

  return { warning };
}