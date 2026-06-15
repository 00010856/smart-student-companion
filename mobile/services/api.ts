import { Platform } from "react-native";
import { EventItem } from "../types/event";
import { getCurrentUser, requireCurrentUser } from "./auth";
import { NotificationItem } from "../types/notification";
import { Campus, RoomLocation, WalkEstimate } from "../types/campus";

// Where the .NET backend lives, resolved per platform:
//   - web / iOS simulator: "localhost" reaches the host machine directly.
//   - Android emulator:    "10.0.2.2" is the emulator's alias for the host.
//   - physical device:     neither works — the phone must reach the PC over the
//                          LAN, so set LAN_API_BASE below to the PC's IP
//                          (e.g. "http://10.188.26.7:5039") and the backend must
//                          listen on 0.0.0.0.
const LAN_API_BASE = ""; // e.g. "http://10.188.26.7:5039" for a real phone

export const API_BASE =
  LAN_API_BASE ||
  Platform.select({
    android: "http://10.0.2.2:5039",
    default: "http://localhost:5039", // web, iOS simulator
  })!;


export async function getEvents(): Promise<EventItem[]> {
  const user = requireCurrentUser();

  const res = await fetch(`${API_BASE}/api/timetable/${user.username}`);

  if (!res.ok) {
    throw new Error("Failed to load timetable");
  }

  const data = await res.json();

  return data.events ?? data.Events ?? [];
}

export async function syncTimetable(params: {
  fromDate: string;
  toDate: string;
}) {
  const user = requireCurrentUser();

  const res = await fetch(`${API_BASE}/api/timetable/scrape`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: user.username,
      password: user.password,
      fromDate: params.fromDate,
      toDate: params.toDate,
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to start sync job");
  }

  return res.json();
}

export async function getNotifications(): Promise<NotificationItem[]> {
  const user = getCurrentUser();
  if (!user) return [];

  const res = await fetch(`${API_BASE}/api/notification/${user.username}`);
  if (!res.ok) return [];

  const data: {
    id: number;
    message: string;
    createdAt: string;
    isRead: boolean;
  }[] = await res.json();

  return data.map((n) => ({
    id: n.id,
    type: "reminder" as const,
    title: "Notification",
    message: n.message,
    eventUid: null,
    read: n.isRead ? 1 : 0,
    createdAt: n.createdAt,
  }));
}

export async function markNotificationRead(id: number): Promise<void> {
  const user = getCurrentUser();
  if (!user) return;

  await fetch(`${API_BASE}/api/notification/${user.username}/${id}`, {
    method: "PATCH",
  });
}

export async function markAllNotificationsRead(): Promise<void> {
  const user = getCurrentUser();
  if (!user) return;

  await fetch(`${API_BASE}/api/notification/${user.username}/read-all`, {
    method: "POST",
  });
}

export async function getCampuses(): Promise<Campus[]> {
  const res = await fetch(`${API_BASE}/api/campuses`);

  if (!res.ok) {
    throw new Error("Failed to load campuses");
  }

  return res.json();
}

export async function resolveRoom(code: string): Promise<RoomLocation> {
  const res = await fetch(`${API_BASE}/api/rooms/${encodeURIComponent(code)}`);

  const data = await res.json();

  if (!res.ok) {
    return data;
  }

  return data;
}

export async function getRouteEstimate(
  from: string,
  to: string
): Promise<WalkEstimate> {
  const res = await fetch(
    `${API_BASE}/api/navigation/route?from=${encodeURIComponent(
      from
    )}&to=${encodeURIComponent(to)}`
  );

  const data = await res.json();
  return data;
}

export async function getWalkTime(
  from: string,
  to: string
): Promise<number | null> {
  try {
    const route = await getRouteEstimate(from, to);
    return typeof route.totalMinutes === "number" ? route.totalMinutes : null;
  } catch {
    return null;
  }
}

export type CourseMaterial = {
  name: string;
  path: string;
};

export type CourseMaterialDetail = {
  courseName: string;
  professors: string[];
  progressPercent: number;
  completedSessions: number;
  totalSessions: number;
  materials: CourseMaterial[];
};

export async function getCourseMaterials(
  courseName: string
): Promise<CourseMaterialDetail | null> {
  try {
    const res = await fetch(
      `${API_BASE}/api/materials/${encodeURIComponent(
        courseName.trim().toLowerCase()
      )}`
    );

    if (!res.ok) return null;

    return await res.json();
  } catch {
    return null;
  }
}
export async function scrapeCourseMaterials(courseName: string) {
  const user = requireCurrentUser();

  const res = await fetch(`${API_BASE}/api/materials/scrape`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: user.username,
      password: user.password,
      courseName: courseName.trim().toLowerCase(),
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to start Moodle material sync");
  }

  return res.json();
}