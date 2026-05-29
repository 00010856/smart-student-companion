import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/api";
import { NotificationItem } from "../types/notification";

// re-fetch every 10 seconds
const POLL_INTERVAL_MS = 10000;

export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getNotifications();
      // console.log("[notifications] fetched:", data.length, "items");
      // console.log("[notifications] unread:", data.filter(n => n.read === 0).length);
      setNotifications(data);
    } catch (err) {
      console.log("[notifications] fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const markRead = useCallback(async (id: number) => {
    await markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: 1 } : n))
    );
  }, []);

  const markAllRead = useCallback(async () => {
    await markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: 1 })));
  }, []);

  useEffect(() => {
    refresh();

    // Poll while app is open
    intervalRef.current = setInterval(refresh, POLL_INTERVAL_MS);

    // Also re-fetch immediately when app comes back to foreground
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      sub.remove();
    };
  }, [refresh]);

  const unreadCount = notifications.filter((n) => n.read === 0).length;

  return { notifications, loading, unreadCount, markRead, markAllRead, refresh };
}
