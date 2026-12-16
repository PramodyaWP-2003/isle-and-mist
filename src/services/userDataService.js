
import * as cloudTrips from "./savedTripService";
import * as localTrips from "../utils/tripStorage";

import * as cloudFavorites from "./favoritesService";
import * as localFavorites from "../utils/dashboardStorage";

export async function getUserTrips(userId) {
  return userId
    ? cloudTrips.getSavedTrips()
    : localTrips.getSavedTrips();
}

export async function saveUserTrip(userId, trip) {
  return userId
    ? cloudTrips.saveTrip(trip)
    : localTrips.saveTrip(trip);
}

export async function deleteUserTrip(userId, id) {
  return userId
    ? cloudTrips.deleteTrip(id)
    : localTrips.deleteTrip(id);
}

export async function getUserFavorites(userId) {
  return userId
    ? cloudFavorites.getFavorites()
    : localFavorites.getFavorites();
}

export async function toggleUserFavorite(userId, slug) {
  return userId
    ? cloudFavorites.toggleFavorite(slug)
    : localFavorites.toggleFavorite(slug);
}
