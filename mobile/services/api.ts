import { EventItem } from "../types/event";

export const API_BASE = "http://172.20.10.3:8080";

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