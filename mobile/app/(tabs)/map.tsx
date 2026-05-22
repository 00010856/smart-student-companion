import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

export default function MapScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>Campus Map</Text>
      <Text style={styles.subtitle}>Navigation between UT Capitole sites</Text>

      <View style={styles.mapCard}>
        <Ionicons name="map" size={64} color="#2563EB" />
        <Text style={styles.mapTitle}>Route to next class</Text>
        <Text style={styles.mapText}>
          Your next class location is not specified yet. Once room data is available,
          the app will estimate travel time automatically.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F6F7FB", paddingHorizontal: 20 },
  title: { color: "#111827", fontSize: 32, fontWeight: "900", marginTop: 16 },
  subtitle: { color: "#94A3B8", marginTop: 4 },
  mapCard: { backgroundColor: "#FFFFFF", marginTop: 24, borderRadius: 32, padding: 28, alignItems: "center" },
  mapTitle: { color: "#111827", fontSize: 22, fontWeight: "900", marginTop: 16 },
  mapText: { color: "#64748B", textAlign: "center", lineHeight: 22, marginTop: 10 },
  routeCard: { backgroundColor: "#111827", borderRadius: 28, padding: 22, marginTop: 18 },
  routeTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "900", marginBottom: 12 },
  routeText: { color: "#CBD5E1", marginTop: 8 }
});