import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppHeader from "../../components/AppHeader";
import { getEvents } from "../../services/api";
import { useColors } from "../../styles/colors";
import { radius } from "../../styles/radius";
import { EventItem } from "../../types/event";

type CourseSummary = {
  name: string;
  room: string | null;
  campus: string | null;
  nextStart: string | null;
  nextEnd: string | null;
  sessionCount: number;
};

export default function CoursesScreen() {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadCourses() {
    setLoading(true);
    try {
      const data = await getEvents();
      setEvents(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  }, []);

  const courses = useMemo(() => buildCoursesFromEvents(events), [events]);

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadCourses} />
        }
      >
        <Text style={styles.title}>Courses</Text>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 30 }} />
        ) : courses.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="book-outline" size={34} color={colors.muted} />
            <Text style={styles.emptyTitle}>No courses found</Text>
            <Text style={styles.emptyText}>
              Sync your timetable first to see your courses.
            </Text>
          </View>
        ) : (
          courses.map((course) => (
            <TouchableOpacity
              key={course.name}
              style={styles.courseCard}
              activeOpacity={0.85}
              onPress={() =>
                (router.push as any)({
                  pathname: "/course/[courseName]",
                  params: {
                    courseName: course.name,
                    room: course.room || "",
                    campus: course.campus || "",
                    nextStart: course.nextStart || "",
                    nextEnd: course.nextEnd || "",
                    sessionCount: String(course.sessionCount),
                  },
                })
              }
            >
              <View style={styles.courseIcon}>
                <Ionicons name="book-outline" size={22} color={colors.blue} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.courseName} numberOfLines={2}>
                  {course.name}
                </Text>

                <Text style={styles.courseSub}>
                  {course.sessionCount} timetable session
                  {course.sessionCount > 1 ? "s" : ""}
                </Text>
              </View>

              <Ionicons name="chevron-forward" size={22} color={colors.muted} />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function buildCoursesFromEvents(events: EventItem[]): CourseSummary[] {
  const now = new Date();
  const grouped = new Map<string, EventItem[]>();

  for (const event of events) {
    const name = event.course || "";

    if (!name || name.trim().length === 0) {
      continue;
    }

    const eventOccurance = events.filter((e) => e.course === name).length;

    if (eventOccurance < 3) {
      continue;
    }

    const key = name.trim();

    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(event);
  }

  return Array.from(grouped.entries())
    .map(([name, courseEvents]) => {
      const sorted = [...courseEvents].sort((a, b) => {
        const aDate = new Date(a.startTime || "").getTime();
        const bDate = new Date(b.startTime || "").getTime();
        return aDate - bDate;
      });

      const next =
        sorted.find((event) => {
          const date = new Date(event.startTime || "");
          return !Number.isNaN(date.getTime()) && date >= now;
        }) || sorted[0];

      return {
        name,
        room: next?.room || null,
        campus: null,
        nextStart: next?.startTime || null,
        nextEnd: next?.endTime || null,
        sessionCount: courseEvents.length,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

function makeStyles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.bg,
      paddingHorizontal: 18,
    },
    content: {
      paddingBottom: 130,
    },
    title: {
      fontSize: 34,
      fontWeight: "900",
      color: colors.text,
      marginTop: 18,
      marginBottom: 18,
    },
    courseCard: {
      backgroundColor: colors.card,
      borderRadius: radius.xl,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      marginBottom: 12,
    },
    courseIcon: {
      width: 48,
      height: 48,
      borderRadius: 16,
      backgroundColor: "#DBEAFE",
      alignItems: "center",
      justifyContent: "center",
    },
    courseName: {
      fontSize: 18,
      fontWeight: "900",
      color: colors.text,
    },
    courseMeta: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.muted,
      marginTop: 5,
    },
    courseSub: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.muted,
      marginTop: 4,
    },
    emptyCard: {
      backgroundColor: colors.card,
      borderRadius: radius.xl,
      padding: 24,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: "900",
      color: colors.text,
      marginTop: 12,
    },
    emptyText: {
      fontSize: 14,
      color: colors.muted,
      textAlign: "center",
      marginTop: 6,
    },
  });
}
