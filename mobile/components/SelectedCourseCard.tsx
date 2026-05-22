import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../styles/colors";
import { radius } from "../styles/radius";
import { EventItem } from "../types/event";
import { formatTime } from "../utils/time";

export default function SelectedCourseCard({ event }: { event: EventItem }) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Text style={styles.label}>Selected Course</Text>
        <Text style={styles.pill}>TODAY</Text>
      </View>

      <Text style={styles.title}>{event.title}</Text>

      <View style={styles.infoRow}>
        <Ionicons name="time-outline" size={16} color={colors.muted} />
        <Text style={styles.info}>
          {formatTime(event.startTime)} - {formatTime(event.endTime)}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="location-outline" size={16} color={colors.muted} />
        <Text style={styles.info}>
          {event.room === "Unknown room" ? "Room not specified" : event.room}
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.secondaryButton}>
          <Ionicons name="document-text-outline" size={20} color={colors.text} />
          <Text style={styles.secondaryText}>Resources</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.primaryButton}>
          <Ionicons name="navigate-outline" size={20} color="#FFFFFF" />
          <Text style={styles.primaryText}>Campus Map</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 24,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.text,
  },
  pill: {
    backgroundColor: "#E5E7EB",
    color: colors.text,
    fontSize: 11,
    fontWeight: "900",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    overflow: "hidden",
  },
  title: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.text,
    marginTop: 18,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  info: {
    color: colors.muted,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  primaryText: {
    color: "#FFFFFF",
    fontWeight: "900",
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: "#F4F4F5",
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    gap: 8,
  },
  secondaryText: {
    color: colors.text,
    fontWeight: "900",
  },
});