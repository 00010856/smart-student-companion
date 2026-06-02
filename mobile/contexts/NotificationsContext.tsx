import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { useNotifications } from "../hooks/useNotifications";
import { NotificationItem } from "../types/notification";

const PREF_KEY = "pref_push_notifications";

type NotificationsContextValue = {
  unreadCount: number;
  bannerNotification: NotificationItem | null;
  dismissBanner: () => void;
};

const NotificationsContext = createContext<NotificationsContextValue>({
  unreadCount: 0,
  bannerNotification: null,
  dismissBanner: () => {},
});

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const { notifications, unreadCount } = useNotifications();
  const [pushEnabled, setPushEnabled] = useState(true);
  const [bannerNotification, setBannerNotification] = useState<NotificationItem | null>(null);
  const prevIdsRef = useRef<Set<number>>(new Set());

  async function loadPref() {
    const val = await AsyncStorage.getItem(PREF_KEY);
    setPushEnabled(val !== "false");
  }

  // Re-read push preference on every poll cycle
  useEffect(() => {
    loadPref();
  }, [unreadCount]);

  // Re-read when app comes back from background
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") loadPref();
    });
    return () => sub.remove();
  }, []);

  // Detect newly arrived notifications and trigger banner
  useEffect(() => {
    if (notifications.length === 0) {
      prevIdsRef.current = new Set();
      return;
    }

    const currentIds = new Set(notifications.map((n) => n.id));

    // Only show banner after the first load (prevIds already populated)
    if (prevIdsRef.current.size > 0) {
      const newOnes = notifications.filter(
        (n) => !prevIdsRef.current.has(n.id) && n.read === 0
      );
      if (newOnes.length > 0) {
        setBannerNotification(newOnes[0]);
      }
    }

    prevIdsRef.current = currentIds;
  }, [notifications]);

  function dismissBanner() {
    setBannerNotification(null);
  }

  return React.createElement(
    NotificationsContext.Provider,
    {
      value: {
        unreadCount: pushEnabled ? unreadCount : 0,
        bannerNotification: pushEnabled ? bannerNotification : null,
        dismissBanner,
      },
    },
    children
  );
}

export function useNotificationsContext() {
  return useContext(NotificationsContext);
}