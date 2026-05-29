import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppHeader from "../../components/AppHeader";
import { useNotifications } from "../../hooks/useNotifications";
import { getEvents, syncEvents } from "../../services/api";
import { rescheduleIfEnabled } from "./settings";
import { colors } from "../../styles/colors";
import { radius } from "../../styles/radius";
import { EventItem } from "../../types/event";
import { formatTime } from "../../utils/time";

export default function HomeScreen() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const { unreadCount } = useNotifications();

  async function load() {
    try {
      const data = await getEvents();
      setEvents(data);
      rescheduleIfEnabled(data);
    } finally {
      setLoading(false);
    }
  }

  async function handleSync() {
    setSyncing(true);
    const data = await syncEvents();
    if (data.length > 0) {
      setEvents(data);
      rescheduleIfEnabled(data);
    }
    await load();
    setSyncing(false);
  }

  useEffect(() => {
    load();
  }, []);

  const nextClass = events[0];

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader unreadCount={unreadCount} />

      <View style={styles.alertCard}>
        <View style={styles.alertIcon}>
          <Ionicons name="alert-circle" size={18} color={colors.red} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.alertTitle}>Smart Alert</Text>
          <Text style={styles.alertText}>
            Timetable synced with ADE. Check today’s class before leaving.
          </Text>
        </View>
      </View>

      <Text style={styles.sectionLabel}>CURRENT CLASS</Text>

      <View style={styles.currentCard}>
        <View style={styles.currentHeader}>
          <Text style={styles.currentTitle}>
            {nextClass?.title || "No class found"}
          </Text>
          <View style={styles.livePill}>
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        <Text style={styles.currentMeta}>
          {nextClass
            ? `${nextClass.startTime.split(" ")[0]} · ${formatTime(
                nextClass.startTime
              )} - ${formatTime(nextClass.endTime)}`
            : "Sync ADE timetable first"}
        </Text>

        <Text style={styles.currentRoom}>
          {nextClass?.location === "Unknown campus"
            ? "Campus not specified"
            : nextClass?.location}
        </Text>

        <View style={styles.timeRow}>
          <Text style={styles.bigTime}>45 mins</Text>
          <Ionicons name="hourglass-outline" size={34} color="#334155" />
        </View>

        <View style={styles.progressBar}>
          <View style={styles.progressFill} />
        </View>
      </View>

      <TouchableOpacity style={styles.syncButton} onPress={handleSync}>
        <Text style={styles.syncText}>{syncing ? "Syncing..." : "Sync ADE"}</Text>
      </TouchableOpacity>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionLabel}>NEXT UP</Text>
        <Text style={styles.seeAll}>SEE FULL WEEK</Text>
      </View>

      <FlatList
        data={events}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.classCard}>
            <View style={styles.classStripe} />

            <View style={{ flex: 1 }}>
              <Text style={styles.classTitle}>{item.title}</Text>
              <Text style={styles.classMeta}>
                {item.startTime.split(" ")[0]} · {formatTime(item.startTime)} -{" "}
                {formatTime(item.endTime)}
              </Text>
              <Text style={styles.classRoom}>
                {item.location === "Unknown campus"
                  ? "Campus not specified"
                  : item.location}
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 18 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  alertCard: {
    backgroundColor: colors.redSoft,
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
  alertIcon: {
    width: 28,
    height: 28,
    borderRadius: 10,
    backgroundColor: "#FECACA",
    alignItems: "center",
    justifyContent: "center",
  },
  alertTitle: { fontSize: 12, fontWeight: "900", color: "#991B1B" },
  alertText: { fontSize: 11, color: "#B91C1C", marginTop: 2, lineHeight: 15 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "900",
    color: colors.muted,
    marginTop: 18,
    marginBottom: 8,
  },
  currentCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: 18,
  },
  currentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  currentTitle: { flex: 1, fontSize: 18, fontWeight: "900", color: "#FFFFFF" },
  livePill: {
    backgroundColor: colors.blue,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  liveText: { color: "#FFFFFF", fontSize: 9, fontWeight: "900" },
  currentMeta: { color: "#CBD5E1", fontSize: 12, marginTop: 8 },
  currentRoom: { color: "#94A3B8", fontSize: 12, marginTop: 4 },
  timeRow: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bigTime: { color: "#FFFFFF", fontSize: 30, fontWeight: "900" },
  progressBar: {
    height: 4,
    backgroundColor: "#334155",
    borderRadius: radius.full,
    marginTop: 14,
    overflow: "hidden",
  },
  progressFill: { width: "55%", height: "100%", backgroundColor: colors.blue },
  syncButton: {
    backgroundColor: colors.blue,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 14,
  },
  syncText: { color: "#FFFFFF", fontWeight: "900" },
  sectionHeader: {
    marginTop: 18,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  seeAll: { fontSize: 10, fontWeight: "900", color: colors.blue },
  list: { gap: 10, paddingBottom: 120 },
  classCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  classStripe: {
    width: 4,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.blue,
  },
  classTitle: { color: colors.text, fontSize: 14, fontWeight: "900" },
  classMeta: { color: colors.muted, fontSize: 12, marginTop: 4 },
  classRoom: { color: colors.softMuted, fontSize: 11, marginTop: 2 },
});