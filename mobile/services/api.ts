import { EventItem } from "../types/event";
import { requireCurrentUser } from "./auth";
import { NotificationItem } from "../types/notification";

export const API_BASE = "http://172.20.10.3:5050";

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
  const res = await fetch(`${API_BASE}/api/notifications`);
  return res.json();
}

export async function markNotificationRead(id: number): Promise<void> {
  await fetch(`${API_BASE}/api/notifications/${id}/read`, { method: "PATCH" });
}

export async function markAllNotificationsRead(): Promise<void> {
  await fetch(`${API_BASE}/api/notifications/read-all`, { method: "POST" });
}