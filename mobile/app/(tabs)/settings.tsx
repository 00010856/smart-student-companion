import { StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SettingsScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.subtitle}>Preferences and synchronization</Text>

      <View style={styles.card}>
        <View style={styles.row}>
          <View>
            <Text style={styles.rowTitle}>Push notifications</Text>
            <Text style={styles.rowText}>Class reminders and room changes</Text>
          </View>
          <Switch value />
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <View>
            <Text style={styles.rowTitle}>Offline cache</Text>
            <Text style={styles.rowText}>Keep timetable available offline</Text>
          </View>
          <Switch value />
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <View>
            <Text style={styles.rowTitle}>ADE sync</Text>
            <Text style={styles.rowText}>Manual sync for current prototype</Text>
          </View>
          <Switch value />
        </View>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Smart Timetable</Text>
        <Text style={styles.infoText}>
          Prototype version connected to UT Capitole ADE timetable through a backend scraper.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F6F7FB", paddingHorizontal: 20 },
  title: { color: "#111827", fontSize: 32, fontWeight: "900", marginTop: 16 },
  subtitle: { color: "#94A3B8", marginTop: 4 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 28, padding: 20, marginTop: 24 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rowTitle: { color: "#111827", fontSize: 16, fontWeight: "900" },
  rowText: { color: "#94A3B8", marginTop: 4 },
  divider: { height: 1, backgroundColor: "#E5E7EB", marginVertical: 18 },
  infoCard: { backgroundColor: "#DBEAFE", borderRadius: 28, padding: 22, marginTop: 18 },
  infoTitle: { color: "#1E3A8A", fontSize: 20, fontWeight: "900" },
  infoText: { color: "#2563EB", marginTop: 8, lineHeight: 22 }
});