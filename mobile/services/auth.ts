import AsyncStorage from "@react-native-async-storage/async-storage";

export type AuthUser = {
  username: string;
  password: string;
};

const AUTH_KEY = "smart_timetable_auth";

let currentUser: AuthUser | null = null;

export async function saveCurrentUser(user: AuthUser) {
  currentUser = user;
  await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

export async function loadCurrentUser() {
  const raw = await AsyncStorage.getItem(AUTH_KEY);

  if (!raw) return null;

  currentUser = JSON.parse(raw);
  return currentUser;
}

export function getCurrentUser() {
  return currentUser;
}

export function requireCurrentUser() {
  if (!currentUser) {
    throw new Error("No user logged in");
  }

  return currentUser;
}

export async function logout() {
  currentUser = null;
  await AsyncStorage.removeItem(AUTH_KEY);
}