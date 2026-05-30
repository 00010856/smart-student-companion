import * as Notifications from "expo-notifications";
import { EventItem } from "../types/event";

const REMINDER_MINUTES = 15;

// Maps weekday names to JS day numbers (0 = Sunday)
const DAY_INDEX: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

/**
 * Parses both formats the backend may produce:
 *   - ISO datetime string  (future adeScraper format)
 *   - "DayName HH.MM"     (current ADE scraper format)
 */
function parseStartTime(startTime: string): Date | null {
  // ISO
  const iso = new Date(startTime);
  if (!isNaN(iso.getTime())) return iso;

  // Fall back to "Monday 09.00"
  const [dayName, decimalStr] = startTime.split(" ");
  const decimal = parseFloat(decimalStr);
  if (isNaN(decimal) || DAY_INDEX[dayName] === undefined) return null;

  const totalMinutes = Math.round((decimal * 60) / 30) * 30;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const now = new Date();
  const currentDay = now.getDay();
  const targetDay = DAY_INDEX[dayName];

  let daysUntil = targetDay - currentDay;
  const alreadyPast = 
    daysUntil === 0 && now.getHours() * 60 + now.getMinutes() >= hours * 60 + minutes;
  if (daysUntil < 0 || alreadyPast) daysUntil += 7;

  const date = new Date(now);
  date.setDate(now.getDate() + daysUntil);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

// Schedule local push notifications to remind about upcoming classes
export async function scheduleClassReminder(event: EventItem): Promise<string | null> {
  const startDate = parseStartTime(event.startTime);
  if (!startDate) return null;

  // Cancels and reschedules: every time the timetable syncs, old reminders are cleared and new ones are scheduled to avoid duplicates
  const triggerDate = new Date(startDate.getTime() - REMINDER_MINUTES * 60 * 1000);
  if (triggerDate <= new Date()) return null;

  const location =
    event.room || (event.location !== "Unknown campus" ? event.location : "");

  return Notifications.scheduleNotificationAsync({
    content: {
      title: `Class in ${REMINDER_MINUTES} minutes`,
      body: location ? `${event.title} · ${location}` : event.title,
      data: { eventId: event.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
    },
  });
}

export async function scheduleAllReminders(events: EventItem[]): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const event of events) {
    await scheduleClassReminder(event);
  }
}

export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
