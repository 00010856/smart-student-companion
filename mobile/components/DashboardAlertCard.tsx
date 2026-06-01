import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../styles/colors";
import { radius } from "../styles/radius";

export type DashboardAlert = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  color?: string;
};

export default function DashboardAlertCard({ alert }: { alert: DashboardAlert }) {
  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <Ionicons name={alert.icon} size={22} color={alert.color || colors.blue} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{alert.title}</Text>
        <Text style={styles.message}>{alert.message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#DDE8FF",
    borderRadius: radius.lg,
    padding: 16,
    flexDirection: "row",
    gap: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#C7D8FF",
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: "#EEF4FF",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
  },
  message: {
    color: "#1D4ED8",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
});