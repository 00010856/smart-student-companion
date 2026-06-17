import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useColors } from "../styles/colors";
import { radius } from "../styles/radius";
import { EventItem } from "../types/event";
import { formatTime } from "../utils/time";

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date";

  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}

function isExamEvent(event: EventItem) {
  const color = event.color?.toLowerCase() || "";
  const eventText = `${event.course || ""} ${event.room || ""}`.toLowerCase();

  return (
    color.includes("red") ||
    color.includes("#ff0000") ||
    color.includes("rgb(255, 0, 0)") ||
    color.includes("rgba(255, 0, 0") ||
    eventText.includes("exam") ||
    eventText.includes("examen") ||
    eventText.includes("partiel")
  );
}

export default function SelectedCourseCard({ event }: { event: EventItem }) {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.label}>Selected Course</Text>

        <Text style={styles.pill}>{formatDate(event.startTime)}</Text>
      </View>

      {isExamEvent(event) && <Text style={styles.examText}>EXAM</Text>}

      <Text numberOfLines={2} style={styles.title}>
        {event.course || "Untitled course"}
      </Text>

      <View style={styles.infoContainer}>
        <View style={styles.infoRow}>
          <Ionicons name="time-outline" size={16} color={colors.muted} />

          <Text style={styles.info}>
            {formatTime(event.startTime)} - {formatTime(event.endTime)}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={16} color={colors.muted} />

          <Text numberOfLines={1} style={styles.info}>
            {event.professor || "Professor not specified"}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={16} color={colors.muted} />

          <Text numberOfLines={1} style={styles.info}>
            {event.room || "Room not specified"}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() =>
            (router.push as any)({
              pathname: "/course/[courseName]",
              params: {
                courseName: event.course || "",
                room: event.room || "",
                nextStart: event.startTime || "",
                nextEnd: event.endTime || "",
              },
            })
          }
        >
          <Ionicons name="document-text-outline" size={20} color={colors.text} />
          <Text style={styles.secondaryText}>Resources</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() =>
            router.push({
              pathname: "/(tabs)/map",
              params: {
                to: event.room || "",
              },
            })
          }
        >
          <Ionicons name="navigate-outline" size={22} color="#FFFFFF" />
          <Text style={styles.primaryText}>Campus Map</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    card: {
      marginTop: 14,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
    },

    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    label: {
      fontSize: 18,
      fontWeight: "900",
      color: colors.text,
    },

    pill: {
      backgroundColor: colors.border,
      color: colors.text,
      fontSize: 11,
      fontWeight: "900",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: radius.full,
      overflow: "hidden",
    },

    examText: {
      color: "#EF4444",
      fontSize: 18,
      fontWeight: "900",
      marginTop: 10,
      marginBottom: -4,
    },

    title: {
      marginTop: 12,
      fontSize: 17,
      lineHeight: 22,
      fontWeight: "900",
      color: colors.text,
    },

    infoContainer: {
      marginTop: 10,
      gap: 6,
    },

    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },

    info: {
      flex: 1,
      color: colors.muted,
      fontSize: 14,
      fontWeight: "600",
    },

    actions: {
      flexDirection: "row",
      gap: 10,
      marginTop: 16,
    },

    primaryButton: {
      flex: 1,
      height: 48,
      backgroundColor: colors.primary,
      borderRadius: radius.lg,
      justifyContent: "center",
      alignItems: "center",
      flexDirection: "row",
      gap: 8,
    },

    primaryText: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "900",
    },

    secondaryButton: {
      flex: 1,
      height: 48,
      backgroundColor: colors.bg,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
      flexDirection: "row",
      gap: 8,
    },

    secondaryText: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "900",
    },
  });
}