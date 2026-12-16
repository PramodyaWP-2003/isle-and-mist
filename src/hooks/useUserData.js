
import {
  useState,
  useEffect,
  useCallback,
} from "react";

export default function useUserData(userId, loader) {
  const accountId = userId || "guest";

  const [attempt, setAttempt] = useState(0);

  const [result, setResult] = useState({
    accountId: null,
    attempt: -1,
    data: [],
    error: "",
  });

  const retry = useCallback(() => {
    setAttempt((previous) => previous + 1);
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await loader(userId);

        if (active) {
          setResult({
            accountId,
            attempt,
            data,
            error: "",
          });
        }
      } catch (error) {
        if (active) {
          setResult({
            accountId,
            attempt,
            data: [],
            error:
              error.message ||
              "Unable to load your data.",
          });
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [accountId, userId, loader, attempt]);

  useEffect(() => {
    window.addEventListener(
      "isle-and-mist-data-change",
      retry
    );

    window.addEventListener("storage", retry);

    return () => {
      window.removeEventListener(
        "isle-and-mist-data-change",
        retry
      );

      window.removeEventListener("storage", retry);
    };
  }, [retry]);

  const sameAccount =
    result.accountId === accountId;

  return {
    data: sameAccount ? result.data : [],
    loading:
      !sameAccount || result.attempt !== attempt,
    error: sameAccount ? result.error : "",
    retry,
  };
}
