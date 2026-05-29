import { EventItem } from "../types/event";
import { NotificationItem } from "../types/notification";

export const API_BASE = "http://192.168.1.10:8080";

export async function getEvents(): Promise<EventItem[]> {
  const res = await fetch(`${API_BASE}/api/events`);
  return res.json();
}

export async function syncEvents(): Promise<EventItem[]> {
  const res = await fetch(`${API_BASE}/api/sync`, {
    method: "POST",
  });

  const data = await res.json();
  return data.events || [];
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