import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getExperiences,
  getAdminExperiences,
  getFeaturedExperiences,
  getExperienceBySlug,
  getExperienceDestinationOptions,
} from "../services/experienceService";

// =============================================
// 01. REUSABLE ASYNCHRONOUS DATA HOOK
// =============================================

function useAsyncData(fetcher) {
  const [attempt, setAttempt] =
    useState(0);

  const [result, setResult] =
    useState(null);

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
                : "Unable to load experiences.",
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
    setAttempt(
      (previous) => previous + 1
    );
  }, []);

  const isCurrent =
    result?.fetcher === fetcher &&
    result?.attempt === attempt;

  return {
    data:
      isCurrent ? result.data : null,

    loading: !isCurrent,

    error:
      isCurrent ? result.error : null,

    retry,
  };
}

// =============================================
// 02. PUBLIC AND ADMIN EXPERIENCES
// =============================================

export function useExperiences(
  admin = false
) {
  const fetcher = useCallback(
    async () => {
      if (admin) {
        const [
          experiences,
          destinations,
        ] = await Promise.all([
          getAdminExperiences(),

          getExperienceDestinationOptions(),
        ]);

        return {
          experiences,

          destinations,
        };
      }

      const experiences =
        await getExperiences();

      return {
        experiences,

        destinations: [],
      };
    },
    [admin]
  );

  const result = useAsyncData(fetcher);

  return {
    experiences:
      result.data?.experiences ?? [],

    destinations:
      result.data?.destinations ?? [],

    loading: result.loading,

    error: result.error,

    retry: result.retry,
  };
}

// =============================================
// 03. FEATURED EXPERIENCES
// =============================================

export function useFeaturedExperiences(
  limit = 6
) {
  const fetcher = useCallback(
    () => getFeaturedExperiences(limit),

    [limit]
  );

  const result = useAsyncData(fetcher);

  return {
    experiences: result.data ?? [],

    loading: result.loading,

    error: result.error,

    retry: result.retry,
  };
}

// =============================================
// 04. SINGLE EXPERIENCE
// =============================================

export function useExperience(slug) {
  const fetcher = useCallback(
    () =>
      slug
        ? getExperienceBySlug(slug)
        : Promise.resolve(null),

    [slug]
  );

  const result = useAsyncData(fetcher);

  return {
    experience: result.data,

    loading: result.loading,

    error: result.error,

    retry: result.retry,
  };
}