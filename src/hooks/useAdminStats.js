
import {
  useState,
  useEffect,
  useCallback,
} from "react";

import { getAdminDashboardData } from "../services/adminService";

function useAdminStats() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const data =
          await getAdminDashboardData();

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
            data: null,
            error: error.message,
          });
        }
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [attempt]);

  const refresh = useCallback(() => {
    setAttempt((previous) => previous + 1);
  }, []);

  const isCurrent =
    result?.attempt === attempt;

  return {
    data: isCurrent ? result.data : null,

    loading: !isCurrent,

    error: isCurrent ? result.error : null,

    refresh,
  };
}

export default useAdminStats;
