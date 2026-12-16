import { supabase } from "../lib/supabaseClient";

import destinations from "../data/destinations";
import destinationDetails from "../data/destinationDetails";
import destinationGallery from "../data/destinationGallery";
import destinationAttractions from "../data/destinationAttractions";
import destinationTips from "../data/destinationTips";
import { plannerActivities } from "../data/plannerData";

import {
  uploadDestinationCover,
  addDestinationGalleryImage,
  updateGalleryImageAlt,
} from "../services/destinationMediaService";

function checkError(error) {
  if (error) {
    throw new Error(error.message);
  }
}

function normalize(value) {
  return String(value ?? "").trim().toLowerCase();
}

function normalizeCategory(legacy) {
  const categoryMap = {
    nature: "Nature",
    beach: "Beach",
    culture: "Culture",
    wildlife: "Wildlife",
    adventure: "Adventure",
  };

  const destinationCategoryMap = {
    ella: "Nature",
    sigiriya: "Culture",
    mirissa: "Beach",
    kandy: "Culture",
    galle: "Culture",
    "nuwara-eliya": "Nature",
    yala: "Wildlife",
  };

  const category =
    categoryMap[normalize(legacy.category)] ||
    destinationCategoryMap[legacy.id];

  if (!category) {
    throw new Error(
      `Unsupported category: ${legacy.category}`
    );
  }

  return category;
}

// Convert an existing local image into a supported upload file.

async function createImageFile(source, filename) {
  const response = await fetch(source);

  if (!response.ok) {
    throw new Error(`Unable to load image: ${filename}`);
  }

  const blob = await response.blob();

  const bitmap = await createImageBitmap(blob);

  try {
    const scale = Math.min(
      1,
      2400 / Math.max(bitmap.width, bitmap.height)
    );

    const canvas = document.createElement("canvas");

    canvas.width = Math.max(
      1,
      Math.round(bitmap.width * scale)
    );

    canvas.height = Math.max(
      1,
      Math.round(bitmap.height * scale)
    );

    const context = canvas.getContext("2d");

    context.fillStyle = "#ffffff";

    context.fillRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    context.drawImage(
      bitmap,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const convertedBlob = await new Promise(
      (resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.85)
    );

    if (!convertedBlob) {
      throw new Error("Image conversion failed.");
    }

    return new File(
      [convertedBlob],
      `${filename}.jpg`,
      { type: "image/jpeg" }
    );
  } finally {
    bitmap.close();
  }
}

// Insert content only when a matching record is missing.

async function insertMissingRecords(
  table,
  destinationId,
  records,
  getKey
) {
  if (!records.length) return;

  const { data, error } = await supabase
    .from(table)
    .select("*")
    .eq("destination_id", destinationId);

  checkError(error);

  const existingKeys = new Set(
    (data ?? []).map(getKey)
  );

  const missing = [];

  for (const record of records) {
    const key = getKey(record);

    if (!existingKeys.has(key)) {
      missing.push({
        ...record,
        destination_id: destinationId,
      });

      existingKeys.add(key);
    }
  }

  if (missing.length) {
    const { error: insertError } = await supabase
      .from(table)
      .insert(missing);

    checkError(insertError);
  }
}

// Migrate one destination.

async function migrateDestination(legacy) {
  const details = destinationDetails[legacy.id] ?? {};

  const { data: existing, error } = await supabase
    .from("destinations")
    .select("*")
    .eq("slug", legacy.id)
    .maybeSingle();

  checkError(error);

  let destination = existing;

  if (!destination) {
    const { data, error: insertError } =
      await supabase
        .from("destinations")
        .insert({
          slug: legacy.id,
          name: legacy.name,
          location: legacy.location,
          category: normalizeCategory(legacy),
          description: legacy.description,
          overview:
            details.overview || legacy.description,
          rating: Number(legacy.rating ?? 0),
          experiences: legacy.experiences ?? [],
          best_time: details.bestTime || null,
          suggested_stay:
            details.suggestedStay || null,
          climate: details.climate || null,
          destination_type:
            details.destinationType || null,
          transport: details.transport || null,
          budget: details.budget || null,
          perfect_for: details.perfectFor ?? [],
          featured: Boolean(legacy.featured),
          status: "draft",
        })
        .select()
        .single();

    checkError(insertError);

    destination = data;
  }

  const id = destination.id;

  // Upload the cover only if one is missing.

  if (!destination.cover_image_url && legacy.image) {
    const file = await createImageFile(
      legacy.image,
      `${legacy.id}-cover`
    );

    const result = await uploadDestinationCover(
      id,
      file
    );

    if (result.warning) {
      console.warn(result.warning);
    }
  }

  // Import the original gallery.

  const { data: existingImages, error: galleryError } =
    await supabase
      .from("destination_images")
      .select("*")
      .eq("destination_id", id);

  checkError(galleryError);

  const imageAlts = new Set(
    (existingImages ?? []).map((image) =>
      normalize(image.alt_text)
    )
  );

  const gallery = destinationGallery[legacy.id] ?? [];

  for (const [index, image] of gallery.entries()) {
    const alt =
      image.alt || `${legacy.name} photograph ${index + 1}`;

    if (imageAlts.has(normalize(alt))) {
      continue;
    }

    const file = await createImageFile(
      image.src,
      `${legacy.id}-gallery-${index + 1}`
    );

    const result = await addDestinationGalleryImage(
      id,
      file
    );

    await updateGalleryImageAlt(
      id,
      result.data.id,
      alt.slice(0, 200)
    );

    imageAlts.add(normalize(alt));
  }

  // Import attractions.

  const content =
    destinationAttractions[legacy.id] ?? {};

  const attractions = (content.attractions ?? []).map(
    (item, index) => ({
      name: item.name,
      category: item.category || null,
      description: item.description || "",
      sort_order: index,
    })
  );

  await insertMissingRecords(
    "destination_attractions",
    id,
    attractions,
    (item) => normalize(item.name)
  );

  // Import activities.

  const activityMap = new Map();

  for (const activity of content.activities ?? []) {
    activityMap.set(normalize(activity), {
      name: activity,
      interest: null,
      description: "",
    });
  }

  for (const activity of plannerActivities[legacy.id] ?? []) {
    activityMap.set(normalize(activity.name), {
      name: activity.name,
      interest: activity.interest || null,
      description: "",
    });
  }

  const activities = [...activityMap.values()].map(
    (item, index) => ({
      ...item,
      sort_order: index,
    })
  );

  await insertMissingRecords(
    "destination_activities",
    id,
    activities,
    (item) => normalize(item.name)
  );

  // Import travel tips.

  const legacyTips = destinationTips[legacy.id] ?? {};

  const tips = [];

  for (const category of [
    "packing",
    "safety",
    "etiquette",
    "advice",
  ]) {
    for (const [index, tip] of (
      legacyTips[category] ?? []
    ).entries()) {
      tips.push({
        category,
        tip,
        sort_order: index,
      });
    }
  }

  await insertMissingRecords(
    "destination_tips",
    id,
    tips,
    (item) =>
      `${item.category}:${normalize(item.tip)}`
  );

  return {
    name: legacy.name,
    status: "Success",
    databaseId: id,
  };
}

// Administrator-only migration.

export async function migrateLegacyDestinations() {
  if (!import.meta.env.DEV) {
    throw new Error(
      "Migration is available only in development."
    );
  }

  const { data: isAdmin, error } =
    await supabase.rpc("is_admin");

  checkError(error);

  if (isAdmin !== true) {
    throw new Error(
      "Administrator access is required."
    );
  }

  const results = [];

  for (const destination of destinations) {
    console.log(`Migrating ${destination.name}...`);

    try {
      const result = await migrateDestination(
        destination
      );

      results.push(result);

      console.log(`Completed: ${destination.name}`);
    } catch (error) {
      results.push({
        name: destination.name,
        status: "Failed",
        error: error.message,
      });

      console.error(destination.name, error);
    }
  }

  console.table(results);

  return results;
}