
import {
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  getAdminInquiries,
} from "../services/inquiryService";

export default function useAdminInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setError("");
    setAttempt((previous) => previous + 1);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInquiries() {
      try {
        const data = await getAdminInquiries();

        if (active) {
          setInquiries(data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.message ||
            "Unable to load inquiries."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadInquiries();

    return () => {
      active = false;
    };
  }, [attempt]);

  return {
    inquiries,
    setInquiries,
    loading,
    error,
    retry,
  };
}
