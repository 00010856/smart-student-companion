import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppHeader from "../../components/AppHeader";
import { colors } from "../../styles/colors";
import { radius } from "../../styles/radius";

export default function MapScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader />

      <View style={styles.pageTitle}>
        <Text style={styles.title}>Campus Map</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.routeCard}>
          <View style={styles.routeIcon}>
            <Ionicons name="navigate" size={28} color="#FFFFFF" />
          </View>

          <Text style={styles.routeTitle}>Route to next class</Text>
          <Text style={styles.routeText}>
            Select a course from the schedule to see the best campus route and walking time.
          </Text>

          <TouchableOpacity style={styles.routeButton}>
            <Text style={styles.routeButtonText}>Open selected route</Text>
          </TouchableOpacity>
        </View>
        
      </ScrollView>
    </SafeAreaView>
  );
}

function CampusRule({
  code,
  title,
  detail,
}: {
  code: string;
  title: string;
  detail: string;
}) {
  return (
    <View style={styles.ruleCard}>
      <View style={styles.codeBadge}>
        <Text style={styles.codeText}>{code}</Text>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.ruleTitle}>{title}</Text>
        <Text style={styles.ruleDetail}>{detail}</Text>
      </View>

      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 18,
  },
  pageTitle: {
    marginTop: 14,
  },
  kicker: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800",
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "900",
    marginTop: 2,
  },
  content: {
    paddingBottom: 130,
  },
  routeCard: {
    marginTop: 22,
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: 24,
  },
  routeIcon: {
    width: 54,
    height: 54,
    borderRadius: radius.lg,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  routeTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "900",
    marginTop: 18,
  },
  routeText: {
    color: "#CBD5E1",
    lineHeight: 22,
    marginTop: 8,
  },
  routeButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 20,
  },
  routeButtonText: {
    color: colors.primary,
    fontWeight: "900",
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
    marginTop: 24,
    marginBottom: 12,
  },
  ruleCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  codeBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: "#E0ECFF",
    alignItems: "center",
    justifyContent: "center",
  },
  codeText: {
    color: colors.blue,
    fontWeight: "900",
  },
  ruleTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
  },
  ruleDetail: {
    color: colors.muted,
    marginTop: 4,
    fontSize: 13,
  },
});