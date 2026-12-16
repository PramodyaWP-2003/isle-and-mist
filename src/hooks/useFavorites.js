
import { useRef, useState } from "react";

import useAuth from "./useAuth";
import useUserData from "./useUserData";

import {
  getUserFavorites,
  toggleUserFavorite,
} from "../services/userDataService";

const pendingFavorites = new Set();

export default function useFavorites() {
  const { user } = useAuth();

  const userId = user?.id;
  const accountId = userId || "guest";

  const operationLock = useRef(false);

  const [busy, setBusy] = useState(false);

  const {
    data,
    loading,
    error,
    retry,
  } = useUserData(userId, getUserFavorites);

  async function toggleFavorite(id) {
    const key = `${accountId}:${id}`;

    if (
      operationLock.current ||
      pendingFavorites.has(key)
    ) {
      return;
    }

    operationLock.current = true;
    pendingFavorites.add(key);
    setBusy(true);

    try {
      const favorites =
        await toggleUserFavorite(userId, id);

      retry();

      return favorites;
    } finally {
      operationLock.current = false;
      pendingFavorites.delete(key);
      setBusy(false);
    }
  }

  return {
    favorites: data,
    toggleFavorite,
    accountId,
    loading,
    busy,
    error,
    retry,
  };
}
