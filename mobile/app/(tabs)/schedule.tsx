import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppHeader from "../../components/AppHeader";
import SelectedCourseCard from "../../components/SelectedCourseCard";
import { getEvents } from "../../services/api";
import { colors } from "../../styles/colors";
import { radius } from "../../styles/radius";
import { EventItem } from "../../types/event";
import { formatTime, getRoundedDecimal } from "../../utils/time";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const DAY_SHORT = ["MON", "TUE", "WED", "THU", "FRI"];

function startOfWeek(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;

  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);

  return d;
}

function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function getWeekDays(weekOffset: number) {
  const monday = startOfWeek(new Date());
  const targetMonday = addDays(monday, weekOffset * 7);

  return DAYS.map((fullDay, index) => {
    const date = addDays(targetMonday, index);

    return {
      fullDay,
      short: DAY_SHORT[index],
      date: date.getDate(),
      month: date.toLocaleDateString("en-GB", { month: "long" }),
      year: date.getFullYear(),
    };
  });
}

export default function ScheduleScreen() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [mode, setMode] = useState<"day" | "week">("day");
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [selectedCourse, setSelectedCourse] = useState<EventItem | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);

  useEffect(() => {
    getEvents()
      .then(setEvents)
      .catch(() => setEvents([]));
  }, []);

  const weekDays = getWeekDays(weekOffset);
  const monthTitle = `${weekDays[0].month} ${weekDays[0].year}`;

  const dayEvents = useMemo(() => {
    return events.filter((event) => event.startTime.startsWith(selectedDay));
  }, [events, selectedDay]);

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader />

      <View style={styles.segment}>
        <TouchableOpacity
          style={[styles.segmentItem, mode === "day" && styles.segmentActive]}
          onPress={() => {
            setMode("day");
            setSelectedCourse(null);
          }}
        >
          <Text
            style={[
              styles.segmentText,
              mode === "day" && styles.segmentTextActive,
            ]}
          >
            Day
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentItem, mode === "week" && styles.segmentActive]}
          onPress={() => {
            setMode("week");
            setSelectedCourse(null);
          }}
        >
          <Text
            style={[
              styles.segmentText,
              mode === "week" && styles.segmentTextActive,
            ]}
          >
            Week
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.monthRow}>
        <TouchableOpacity
          style={styles.arrowButton}
          onPress={() => {
            setWeekOffset((p) => p - 1);
            setSelectedCourse(null);
          }}
        >
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </TouchableOpacity>

        <View style={{ alignItems: "center" }}>
          <Text style={styles.monthTitle}>{monthTitle}</Text>
          <Text style={styles.weekSub}>
            {weekDays[0].date} - {weekDays[4].date} {weekDays[4].month}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.arrowButton}
          onPress={() => {
            setWeekOffset((p) => p + 1);
            setSelectedCourse(null);
          }}
        >
          <Ionicons name="chevron-forward" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      {mode === "day" && (
        <View style={styles.daysRow}>
          {weekDays.map((day) => (
            <TouchableOpacity
              key={day.fullDay}
              style={[
                styles.dayBox,
                selectedDay === day.fullDay && styles.dayBoxActive,
              ]}
              onPress={() => {
                setSelectedDay(day.fullDay);
                setSelectedCourse(null);
              }}
            >
              <Text
                style={[
                  styles.dayShort,
                  selectedDay === day.fullDay && styles.dayTextActive,
                ]}
              >
                {day.short}
              </Text>

              <Text
                style={[
                  styles.dayDate,
                  selectedDay === day.fullDay && styles.dayTextActive,
                ]}
              >
                {day.date}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {mode === "day" ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.dayTimeline}>
            {dayEvents.length === 0 ? (
              <EmptyState />
            ) : (
              dayEvents.map((event) => (
                <TouchableOpacity
                  key={event.id}
                  style={styles.dayCard}
                  onPress={() => setSelectedCourse(event)}
                >
                  <View style={styles.timeRail}>
                    <Text style={styles.timeText}>
                      {formatTime(event.startTime)}
                    </Text>

                    <View style={styles.verticalLine} />

                    <Text style={styles.timeEnd}>
                      {formatTime(event.endTime)}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.dayCourseCard,
                      selectedCourse?.id === event.id &&
                        styles.dayCourseCardSelected,
                    ]}
                  >
                    <View style={styles.cardTitleRow}>
                      <Text style={styles.dayCardTitle}>{event.title}</Text>

                      <Text style={styles.badge}>CLASS</Text>
                    </View>

                    <View style={styles.infoRow}>
                      <Ionicons
                        name="calendar-outline"
                        size={14}
                        color={colors.muted}
                      />
                      <Text style={styles.cardInfo}>
                        {event.startTime.split(" ")[0]}
                      </Text>
                    </View>

                    <View style={styles.infoRow}>
                      <Ionicons
                        name="location-outline"
                        size={14}
                        color={colors.muted}
                      />
                      <Text style={styles.cardInfo}>
                        {event.room === "Unknown room"
                          ? "Room not specified"
                          : event.room}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>

          {selectedCourse && <SelectedCourseCard event={selectedCourse} />}
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.weekGrid}>
            <View style={styles.gridHeader}>
              <View style={styles.timeHeader} />

              {weekDays.map((day) => (
                <View key={day.fullDay} style={styles.gridDayHeader}>
                  <Text style={styles.gridDayText}>{day.short[0]}</Text>
                  <Text style={styles.gridDateText}>{day.date}</Text>
                </View>
              ))}
            </View>

            <View style={styles.gridBody}>
              <View style={styles.timeLabels}>
                {["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"].map(
                  (time) => (
                    <Text key={time} style={styles.timeLabel}>
                      {time}
                    </Text>
                  )
                )}
              </View>

              <View style={styles.gridColumns}>
                {DAYS.map((day) => (
                  <View key={day} style={styles.gridColumn}>
                    {events
                      .filter((event) => event.startTime.startsWith(day))
                      .map((event) => {
                        const start = getRoundedDecimal(event.startTime);
                        const end = getRoundedDecimal(event.endTime);

                        const top = Math.max((start - 8) * 37, 0);
                        const height = Math.max((end - start) * 37, 58);

                        return (
                          <TouchableOpacity
                            key={event.id}
                            style={[
                              styles.weekEvent,
                              { top, height },
                              selectedCourse?.id === event.id &&
                                styles.weekEventSelected,
                            ]}
                            onPress={() => setSelectedCourse(event)}
                          >
                            <Text numberOfLines={2} style={styles.weekEventTitle}>
                              {event.title}
                            </Text>

                            <Text style={styles.weekEventMeta}>
                              {formatTime(event.startTime)}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                  </View>
                ))}
              </View>
            </View>
          </View>

          {selectedCourse && <SelectedCourseCard event={selectedCourse} />}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function EmptyState() {
  return (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>No classes</Text>
      <Text style={styles.emptyText}>No timetable blocks for this day.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 18,
  },
  segment: {
    flexDirection: "row",
    backgroundColor: "#EFEDF0",
    padding: 4,
    borderRadius: radius.md,
    marginTop: 14,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  segmentActive: {
    backgroundColor: colors.card,
  },
  segmentText: {
    color: "#555",
    fontWeight: "700",
  },
  segmentTextActive: {
    color: colors.text,
  },
  monthRow: {
    marginTop: 18,
    marginBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  arrowButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  monthTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.text,
  },
  weekSub: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 2,
  },
  daysRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 18,
  },
  dayBox: {
    width: 56,
    height: 64,
    borderRadius: 13,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  dayBoxActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayShort: {
    fontSize: 11,
    color: "#444",
    fontWeight: "700",
  },
  dayDate: {
    fontSize: 20,
    color: "#444",
    fontWeight: "900",
    marginTop: 4,
  },
  dayTextActive: {
    color: "#FFFFFF",
  },
  scrollContent: {
    paddingBottom: 150,
  },
  dayTimeline: {
    gap: 12,
  },
  dayCard: {
    flexDirection: "row",
    gap: 12,
  },
  timeRail: {
    width: 58,
    alignItems: "flex-end",
  },
  timeText: {
    color: "#005CC8",
    fontWeight: "900",
    fontSize: 13,
  },
  verticalLine: {
    width: 1,
    flex: 1,
    backgroundColor: colors.border,
    marginVertical: 6,
  },
  timeEnd: {
    color: colors.softMuted,
    fontWeight: "700",
    fontSize: 11,
  },
  dayCourseCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dayCourseCardSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  cardTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  dayCardTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "900",
    color: colors.text,
  },
  badge: {
    backgroundColor: "#1D67E8",
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "900",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
    overflow: "hidden",
    height: 20,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  cardInfo: {
    color: "#444",
    fontSize: 14,
  },
  weekGrid: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 8,
    minHeight: 505,
  },
  gridHeader: {
    flexDirection: "row",
    height: 30,
  },
  timeHeader: {
    width: 40,
  },
  gridDayHeader: {
    flex: 1,
    alignItems: "center",
  },
  gridDayText: {
    fontSize: 10,
    color: colors.text,
    fontWeight: "800",
  },
  gridDateText: {
    fontSize: 11,
    color: colors.text,
    fontWeight: "900",
  },
  gridBody: {
    flexDirection: "row",
    height: 455,
  },
  timeLabels: {
    width: 40,
    justifyContent: "space-between",
  },
  timeLabel: {
    color: colors.muted,
    fontSize: 10,
  },
  gridColumns: {
    flex: 1,
    flexDirection: "row",
  },
  gridColumn: {
    flex: 1,
    borderLeftWidth: 1,
    borderColor: "#E5E7EB",
    position: "relative",
  },
  weekEvent: {
    position: "absolute",
    left: 2,
    right: 2,
    backgroundColor: colors.greenSoft,
    borderLeftWidth: 3,
    borderLeftColor: colors.green,
    borderRadius: 6,
    padding: 4,
  },
  weekEventSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  weekEventTitle: {
    fontSize: 9,
    fontWeight: "900",
    color: "#0F172A",
  },
  weekEventMeta: {
    fontSize: 9,
    color: colors.blue,
    marginTop: 4,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.text,
  },
  emptyText: {
    color: colors.muted,
    marginTop: 8,
  },
});