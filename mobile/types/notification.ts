export type NotificationType = "new_event" | "event_update" | "removed" | "reminder";

export type NotificationItem = {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  eventUid: string | null;
  read: number; // 0 = unread, 1 = read
  createdAt: string;
};
