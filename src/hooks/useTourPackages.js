import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getTourPackages,
  getAdminTourPackages,
  getFeaturedTourPackages,
  getTourPackageBySlug,
  getTourPackageDestinationOptions,
} from "../services/tourPackageService";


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
        const data =
          await fetcher();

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

                : "Unable to load tour packages.",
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
      isCurrent
        ? result.data
        : null,

    loading: !isCurrent,

    error:
      isCurrent
        ? result.error
        : null,

    retry,
  };
}


// =============================================
// 02. PUBLIC AND ADMIN TOUR PACKAGES
// =============================================

export function useTourPackages(
  admin = false
) {
  const fetcher = useCallback(
    async () => {
      if (admin) {
        const [
          packages,
          destinations,
        ] = await Promise.all([

          getAdminTourPackages(),

          getTourPackageDestinationOptions(),

        ]);

        return {
          packages,

          destinations,
        };
      }

      const packages =
        await getTourPackages();

      return {
        packages,

        destinations: [],
      };
    },

    [admin]
  );


  const result =
    useAsyncData(fetcher);


  return {
    packages:
      result.data?.packages ?? [],

    destinations:
      result.data?.destinations ?? [],

    loading: result.loading,

    error: result.error,

    retry: result.retry,
  };
}


// =============================================
// 03. FEATURED TOUR PACKAGES
// =============================================

export function useFeaturedTourPackages(
  limit = 4
) {
  const fetcher = useCallback(

    () =>
      getFeaturedTourPackages(
        limit
      ),

    [limit]
  );


  const result =
    useAsyncData(fetcher);


  return {
    packages:
      result.data ?? [],

    loading: result.loading,

    error: result.error,

    retry: result.retry,
  };
}


// =============================================
// 04. SINGLE TOUR PACKAGE
// =============================================

export function useTourPackage(
  slug
) {
  const fetcher = useCallback(

    () =>
      slug

        ? getTourPackageBySlug(
            slug
          )

        : Promise.resolve(null),

    [slug]
  );


  const result =
    useAsyncData(fetcher);


  return {
    tourPackage: result.data,

    loading: result.loading,

    error: result.error,

    retry: result.retry,
  };
}