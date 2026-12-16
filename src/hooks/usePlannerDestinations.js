import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getPlannerDestinations,
} from "../services/plannerDestinationService";

export default function usePlannerDestinations() {
  const [attempt, setAttempt] = useState(0);

  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadDestinations() {
      try {
        const destinations =
          await getPlannerDestinations();

        if (active) {
          setResult({
            attempt,
            destinations,
            error: null,
          });
        }
      } catch (error) {
        if (active) {
          setResult({
            attempt,
            destinations: [],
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

  const retry = useCallback(() => {
    setAttempt((previous) => previous + 1);
  }, []);

  const current = result?.attempt === attempt;

  return {
    destinations:
      current ? result.destinations : [],

    loading: !current,

    error: current ? result.error : null,

    retry,
  };
}