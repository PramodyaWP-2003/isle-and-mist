
import { supabase } from "../lib/supabaseClient";

// Retrieve the authenticated user's profile

export async function getUserProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

// Convert Supabase user information
// into our existing application format

export function mapAuthUser(authUser, profile) {
  if (!authUser || !profile) {
    return null;
  }

  return {
    id: authUser.id,
    name: profile.full_name || "Traveler",
    email: authUser.email || "",
    avatar: profile.avatar_url || "",
    role: profile.role,
    createdAt: authUser.created_at,
  };
}

// Register a new account

export async function registerAccount({
  name,
  email,
  password,
}) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,

    options: {
      data: {
        full_name: name.trim(),
      },

      emailRedirectTo:
        `${window.location.origin}/login`,
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    success: true,
    requiresConfirmation: !data.session,
  };
}

// Login

export async function loginAccount({
  email,
  password,
}) {
  const { data, error } =
    await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

  if (error) {
    throw new Error(error.message);
  }

  const profile = await getUserProfile(data.user.id);

  return mapAuthUser(data.user, profile);
}

// Logout

export async function logoutAccount() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}

// Update profile

export async function updateAccountProfile(
  userId,
  updates
) {
  const allowedUpdates = {};

  if (typeof updates.name === "string") {
    const name = updates.name.trim();

    if (!name || name.length > 80) {
      throw new Error(
        "Please enter a valid name."
      );
    }

    allowedUpdates.full_name = name;
  }

  if (typeof updates.avatar === "string") {
    allowedUpdates.avatar_url = updates.avatar;
  }

  if (Object.keys(allowedUpdates).length === 0) {
    return getUserProfile(userId);
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(allowedUpdates)
    .eq("id", userId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

// Temporary compatibility helper for
// existing LocalStorage trip and favorite utilities

export function getCurrentUser() {
  try {
    const value = sessionStorage.getItem(
      "isle-and-mist-current-user"
    );

    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function cacheCurrentUser(user) {
  if (user) {
    sessionStorage.setItem(
      "isle-and-mist-current-user",
      JSON.stringify(user)
    );
  } else {
    sessionStorage.removeItem(
      "isle-and-mist-current-user"
    );
  }
}

export function clearAuthSession() {
  cacheCurrentUser(null);
}
