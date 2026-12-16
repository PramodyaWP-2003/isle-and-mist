import { supabase } from "../lib/supabaseClient";

import {
  mapDestination,
} from "../utils/destinationMapper";

export async function getPlannerDestinations() {
  const records = [];

  const pageSize = 100;

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("destinations")
      .select(`
        *,
        destination_activities (
          id,
          name,
          interest,
          description,
          sort_order
        )
      `)
      .eq("status", "published")
      .order("name", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) {
      throw new Error(error.message);
    }

    const page = data ?? [];

    records.push(...page);

    if (page.length < pageSize) {
      break;
    }

    offset += pageSize;
  }

  return records.map((row) => ({
    ...mapDestination(row),

    activityRecords: [
      ...(row.destination_activities ?? []),
    ].sort(
      (a, b) =>
        a.sort_order - b.sort_order ||
        String(a.id).localeCompare(String(b.id))
    ),
  }));
}