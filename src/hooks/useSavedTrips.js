
import useAuth from "./useAuth";
import useUserData from "./useUserData";

import {
  getUserTrips,
  saveUserTrip,
  deleteUserTrip,
} from "../services/userDataService";

export default function useSavedTrips() {
  const { user } = useAuth();

  const userId = user?.id;

  const {
    data,
    loading,
    error,
    retry,
  } = useUserData(userId, getUserTrips);

  async function saveTrip(trip) {
    const saved = await saveUserTrip(userId, trip);

    retry();

    return saved;
  }

  async function deleteTrip(id) {
    const trips = await deleteUserTrip(userId, id);

    retry();

    return trips;
  }

  return {
    trips: data,
    loading,
    error,
    retry,
    saveTrip,
    deleteTrip,
  };
}
