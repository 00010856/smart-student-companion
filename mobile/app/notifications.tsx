import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNotifications } from "../hooks/useNotifications";
import { useColors } from "../styles/colors";
import { radius } from "../styles/radius";
import { NotificationType } from "../types/notification";

const TYPE_CONFIG: Record<
  NotificationType,
  { icon: keyof typeof Ionicons.glyphMap; color: string; label: string }
> = {
  new_event: { icon: "calendar-outline", color: "#22C55E", label: "New class" },
  event_update: { icon: "create-outline", color: "#2563EB", label: "Updated" },
  removed: { icon: "close-circle-outline", color: "#EF4444", label: "Cancelled" },
  reminder: { icon: "alarm-outline", color: "#F59E0B", label: "Reminder" },
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const { notifications, loading, markRead, markAllRead } = useNotifications();

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Notifications</Text>
        <TouchableOpacity onPress={markAllRead}>
          <Text style={styles.markAll}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      )}

      {!loading && (
        <ScrollView contentContainerStyle={styles.list}>
          {notifications.length === 0 && (
            <View style={styles.empty}>
              <Ionicons
                name="notifications-off-outline"
                size={44}
                color={colors.muted}
              />
              <Text style={styles.emptyTitle}>No notifications</Text>
              <Text style={styles.emptySubtitle}>
                Class changes and reminders will appear here
              </Text>
            </View>
          )}

          {notifications.map((notif) => {
            const cfg = TYPE_CONFIG[notif.type] ?? TYPE_CONFIG.reminder;
            return (
              <TouchableOpacity
                key={notif.id}
                style={[styles.card, notif.read === 0 && styles.cardUnread]}
                onPress={() => markRead(notif.id)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.iconWrap,
                    { backgroundColor: cfg.color + "20" },
                  ]}
                >
                  <Ionicons name={cfg.icon} size={20} color={cfg.color} />
                </View>

                <View style={styles.cardBody}>
                  <View style={styles.cardRow}>
                    <Text style={styles.cardTitle}>{notif.title}</Text>
                    {notif.read === 0 && <View style={styles.dot} />}
                  </View>
                  <Text style={styles.cardMessage}>{notif.message}</Text>
                  <Text style={styles.cardTime}>{timeAgo(notif.createdAt)}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function makeStyles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 18,
      paddingVertical: 14,
      gap: 12,
    },
    backBtn: { padding: 4 },
    title: {
      flex: 1,
      fontSize: 22,
      fontWeight: "900",
      color: colors.text,
    },
    markAll: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.blue,
    },
    center: { flex: 1, justifyContent: "center", alignItems: "center" },
    list: { paddingHorizontal: 18, paddingBottom: 40, gap: 10 },
    empty: {
      alignItems: "center",
      paddingTop: 80,
      gap: 8,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: "900",
      color: colors.text,
      marginTop: 8,
    },
    emptySubtitle: {
      fontSize: 13,
      color: colors.muted,
      textAlign: "center",
      maxWidth: 220,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: 14,
      flexDirection: "row",
      gap: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardUnread: {
      borderColor: colors.blue + "40",
      backgroundColor: colors.bg,
    },
    iconWrap: {
      width: 40,
      height: 40,
      borderRadius: radius.md,
      alignItems: "center",
      justifyContent: "center",
    },
    cardBody: { flex: 1 },
    cardRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    cardTitle: {
      flex: 1,
      fontSize: 14,
      fontWeight: "900",
      color: colors.text,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.blue,
    },
    cardMessage: {
      fontSize: 13,
      color: colors.muted,
      marginTop: 3,
      lineHeight: 18,
    },
    cardTime: {
      fontSize: 11,
      color: colors.softMuted,
      marginTop: 6,
    },
  });
}