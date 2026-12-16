
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getDestinations,
  getFeaturedDestinations,
  getDestinationBySlug,
} from "../services/destinationService";

// Reusable asynchronous data hook

function useAsyncData(fetcher) {
  const [attempt, setAttempt] = useState(0);

  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const data = await fetcher();

        if (active) {
          setResult({
            fetcher,
            attempt,
            data,
            error: null,
          });
        }
      } catch (error) {
        if (active) {
          setResult({
            fetcher,
            attempt,
            data: null,
            error:
              error instanceof Error
                ? error.message
                : "Something went wrong.",
          });
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [fetcher, attempt]);

  const retry = useCallback(() => {
    setAttempt((previous) => previous + 1);
  }, []);

  const isCurrent =
    result?.fetcher === fetcher &&
    result?.attempt === attempt;

  return {
    data: isCurrent ? result.data : null,
    loading: !isCurrent,
    error: isCurrent ? result.error : null,
    retry,
  };
}

// Get all destinations

export function useDestinations() {
  const result = useAsyncData(getDestinations);

  return {
    ...result,
    destinations: result.data ?? [],
  };
}

// Get featured destinations

export function useFeaturedDestinations(
  limit = 4
) {
  const fetcher = useCallback(
    () => getFeaturedDestinations(limit),
    [limit]
  );

  const result = useAsyncData(fetcher);

  return {
    ...result,
    destinations: result.data ?? [],
  };
}

// Get a single destination

export function useDestination(slug) {
  const fetcher = useCallback(
    () =>
      slug
        ? getDestinationBySlug(slug)
        : Promise.resolve(null),
    [slug]
  );

  const result = useAsyncData(fetcher);

  return {
    ...result,
    destination: result.data,
  };
}
