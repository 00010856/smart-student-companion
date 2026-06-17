import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "../styles/colors";
import { radius } from "../styles/radius";

export type DashboardAlert = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  color?: string;
};

export default function DashboardAlertCard({ alert }: { alert: DashboardAlert }) {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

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

function makeStyles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.blue + "18",
      borderRadius: radius.lg,
      padding: 16,
      flexDirection: "row",
      gap: 12,
      marginTop: 14,
      borderWidth: 1,
      borderColor: colors.blue + "40",
    },
    iconBox: {
      width: 38,
      height: 38,
      borderRadius: radius.md,
      backgroundColor: colors.blue + "25",
      alignItems: "center",
      justifyContent: "center",
    },
    title: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "900",
    },
    message: {
      color: colors.muted,
      fontSize: 14,
      lineHeight: 20,
      marginTop: 4,
    },
  });
}