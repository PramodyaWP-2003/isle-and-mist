
import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

import {
  getAdminDestinations,
} from "../services/adminDestinationService";

function useAdminDestinations() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("recent");

  useEffect(() => {
    let active = true;

    async function loadDestinations() {
      try {
        const data = await getAdminDestinations();

        if (active) {
          setResult({
            attempt,
            data,
            error: null,
          });
        }
      } catch (error) {
        if (active) {
          setResult({
            attempt,
            data: [],
            error: error.message,
          });
        }
      }
    }

    loadDestinations();

    return () => {
      active = false;
    };
  }, [attempt]);

  const refresh = useCallback(() => {
    setAttempt((previous) => previous + 1);
  }, []);

  const resetFilters = useCallback(() => {
    setSearch("");
    setCategory("all");
    setStatus("all");
    setSort("recent");
  }, []);

  const isCurrent = result?.attempt === attempt;

  const destinations = useMemo(
    () => result?.data ?? [],
    [result]
  );

  const filteredDestinations = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    const filtered = destinations.filter((item) => {
      const searchableText = [
        item.name,
        item.slug,
        item.location,
        item.category,
        item.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !keyword ||
        searchableText.includes(keyword);

      const matchesCategory =
        category === "all" ||
        item.category === category;

      const matchesStatus =
        status === "all" ||
        item.status === status;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
    });

    return filtered.sort((a, b) => {
      switch (sort) {
        case "name-asc":
          return a.name.localeCompare(b.name);

        case "name-desc":
          return b.name.localeCompare(a.name);

        case "rating":
          return Number(b.rating) - Number(a.rating);

        case "oldest":
          return (
            new Date(a.created_at) -
            new Date(b.created_at)
          );

        default:
          return (
            new Date(b.updated_at) -
            new Date(a.updated_at)
          );
      }
    });
  }, [destinations, search, category, status, sort]);

  return {
    destinations,
    filteredDestinations,

    loading: !isCurrent,
    error: isCurrent ? result.error : null,

    search,
    setSearch,

    category,
    setCategory,

    status,
    setStatus,

    sort,
    setSort,

    refresh,
    resetFilters,
  };
}

export default useAdminDestinations;
