import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type TimetableEvent = {
  id: number;
  uid: string;
  title: string;
  course: string;
  room: string;
  location: string;
  startTime: string;
  endTime: string;
  status: string;
};

const API_BASE = "http://172.20.10.3:8080";

function formatTime(value: string) {
  const decimal = Number(value.split(" ")[1]);

  if (Number.isNaN(decimal)) return value;

  const totalMinutes = Math.round((decimal * 60) / 30) * 30;

  const hour = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${String(hour).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export default function HomeScreen() {
  const [events, setEvents] = useState<TimetableEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");

  async function loadEvents() {
    try {
      setError("");

      const response = await fetch(`${API_BASE}/api/events`);

      if (!response.ok) {
        throw new Error("Could not load events");
      }

      const data = await response.json();

      setEvents(data);
    } catch (err) {
      setError("Cannot connect to backend. Check API_BASE and backend server.");
    } finally {
      setLoading(false);
    }
  }

  async function syncEvents() {
    try {
      setSyncing(true);
      setError("");

      const response = await fetch(`${API_BASE}/api/sync`, {
        method: "POST"
      });

      if (!response.ok) {
        throw new Error("Sync failed");
      }

      await loadEvents();
    } catch (err) {
      setError("Sync failed. Try syncing from browser first.");
    } finally {
      setSyncing(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  const nextClass = events[0];

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color="#2563EB" />
        <Text style={styles.loadingText}>Loading timetable...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.appTitle}>Smart Timetable</Text>
      <Text style={styles.subtitle}>UT Capitole · IMMAA1GC01</Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {nextClass ? (
        <View style={styles.nextCard}>
          <Text style={styles.label}>Next class</Text>

          <Text style={styles.nextTitle}>{nextClass.title}</Text>

          <Text style={styles.nextMeta}>
            {nextClass.startTime.split(" ")[0]} ·{" "}
            {formatTime(nextClass.startTime)} - {formatTime(nextClass.endTime)}
          </Text>

          <Text style={styles.nextMeta}>
            {nextClass.location === "Unknown campus"
              ? "Campus not specified"
              : nextClass.location}
          </Text>
        </View>
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No timetable yet</Text>
          <Text style={styles.emptyText}>
            Press sync after your backend is running.
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.syncButton, syncing && styles.disabledButton]}
        onPress={syncEvents}
        disabled={syncing}
      >
        <Text style={styles.syncText}>
          {syncing ? "Syncing ADE..." : "Sync ADE timetable"}
        </Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Weekly agenda</Text>

      <FlatList
        data={events}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.eventCard}>
            <View style={styles.eventHeader}>
              <Text style={styles.eventDay}>{item.startTime.split(" ")[0]}</Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>{item.status}</Text>
              </View>
            </View>

            <Text style={styles.eventTitle}>{item.title}</Text>

            <Text style={styles.eventMeta}>
              {formatTime(item.startTime)} - {formatTime(item.endTime)}
            </Text>

            <Text style={styles.eventMeta}>
              {item.room === "Unknown room" ? "Room not specified" : item.room}
            </Text>

            <Text style={styles.eventMeta}>
              {item.location === "Unknown campus"
                ? "Campus not specified"
                : item.location}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
    paddingHorizontal: 20,
    paddingTop: 12
  },
  center: {
    flex: 1,
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center"
  },
  loadingText: {
    color: "#CBD5E1",
    marginTop: 12
  },
  appTitle: {
    color: "white",
    fontSize: 32,
    fontWeight: "900",
    marginTop: 12
  },
  subtitle: {
    color: "#94A3B8",
    marginTop: 4,
    marginBottom: 18
  },
  error: {
    color: "#FCA5A5",
    backgroundColor: "#7F1D1D",
    padding: 12,
    borderRadius: 14,
    marginBottom: 14
  },
  nextCard: {
    backgroundColor: "white",
    borderRadius: 28,
    padding: 22,
    marginBottom: 16
  },
  label: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase"
  },
  nextTitle: {
    color: "#020617",
    fontSize: 24,
    fontWeight: "900",
    marginTop: 8
  },
  nextMeta: {
    color: "#475569",
    marginTop: 8,
    fontSize: 15
  },
  emptyCard: {
    backgroundColor: "#1E293B",
    borderRadius: 24,
    padding: 20,
    marginBottom: 16
  },
  emptyTitle: {
    color: "white",
    fontSize: 20,
    fontWeight: "800"
  },
  emptyText: {
    color: "#CBD5E1",
    marginTop: 8
  },
  syncButton: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 18,
    alignItems: "center",
    marginBottom: 24
  },
  disabledButton: {
    opacity: 0.6
  },
  syncText: {
    color: "white",
    fontWeight: "900"
  },
  sectionTitle: {
    color: "white",
    fontSize: 21,
    fontWeight: "900",
    marginBottom: 12
  },
  listContent: {
    gap: 12,
    paddingBottom: 40
  },
  eventCard: {
    backgroundColor: "#1E293B",
    padding: 18,
    borderRadius: 20
  },
  eventHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  eventDay: {
    color: "#93C5FD",
    fontWeight: "900"
  },
  statusBadge: {
    backgroundColor: "#334155",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999
  },
  statusText: {
    color: "#CBD5E1",
    fontSize: 12,
    fontWeight: "700"
  },
  eventTitle: {
    color: "white",
    fontSize: 17,
    fontWeight: "900",
    marginTop: 10
  },
  eventMeta: {
    color: "#CBD5E1",
    marginTop: 6
  }
});