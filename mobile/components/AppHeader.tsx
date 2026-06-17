import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useNotificationsContext } from "../contexts/NotificationsContext";
import { useColors } from "../styles/colors";
import { radius } from "../styles/radius";

export default function AppHeader() {
  const router = useRouter();
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { unreadCount } = useNotificationsContext();

  return (
    <View style={styles.header}>
      <View style={styles.userRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>J</Text>
        </View>
        <Text style={styles.userName}>Jeeyun</Text>
      </View>

      <TouchableOpacity
        style={styles.notification}
        onPress={() => router.push("/notifications")}
      >
        <Ionicons name="notifications-outline" size={20} color={colors.text} />
        {unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {unreadCount > 9 ? "9+" : unreadCount}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    header: {
      height: 56,
      marginTop: 4,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    userRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    avatar: {
      width: 34,
      height: 34,
      borderRadius: radius.full,
      backgroundColor: "#D9E8D8",
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: {
      fontWeight: "900",
      color: colors.text,
    },
    userName: {
      fontSize: 22,
      fontWeight: "900",
      color: colors.text,
    },
    notification: {
      width: 38,
      height: 38,
      borderRadius: radius.full,
      backgroundColor: colors.card,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    badge: {
      position: "absolute",
      top: -4,
      right: -4,
      minWidth: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: colors.red,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 3,
      borderWidth: 2,
      borderColor: colors.bg,
    },
    badgeText: {
      color: "#FFFFFF",
      fontSize: 9,
      fontWeight: "900",
    },
  });
}