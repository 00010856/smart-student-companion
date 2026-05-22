import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppHeader from "../../components/AppHeader";
import { colors } from "../../styles/colors";
import { radius } from "../../styles/radius";

export default function SettingsScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader />

      <View style={styles.pageTitle}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.profileCard}>
          <View style={styles.largeAvatar}>
            <Text style={styles.largeAvatarText}>J</Text>
          </View>

          <View>
            <Text style={styles.profileName}>Jeeyun Song</Text>
            <Text style={styles.profileMeta}>IMMAA1GC01 · UT Capitole</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>App preferences</Text>

        <SettingRow
          icon="notifications-outline"
          title="Push notifications"
          subtitle="Class reminders and room changes"
          enabled
        />

        <SettingRow
          icon="cloud-offline-outline"
          title="Offline cache"
          subtitle="Keep latest timetable on device"
          enabled
        />

        <SettingRow
          icon="sync-outline"
          title="ADE sync"
          subtitle="Manual synchronization for prototype"
          enabled
        />

        <Text style={styles.sectionTitle}>Account</Text>

        <TouchableOpacity style={styles.linkCard}>
          <Ionicons name="help-circle-outline" size={22} color={colors.blue} />
          <Text style={styles.linkText}>Help and documentation</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.linkCard}>
          <Ionicons name="information-circle-outline" size={22} color={colors.blue} />
          <Text style={styles.linkText}>About Smart Timetable</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({
  icon,
  title,
  subtitle,
  enabled,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  enabled: boolean;
}) {
  return (
    <View style={styles.settingCard}>
      <View style={styles.settingIcon}>
        <Ionicons name={icon} size={22} color={colors.blue} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>

      <Switch value={enabled} />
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
  profileCard: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: 20,
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  largeAvatar: {
    width: 58,
    height: 58,
    borderRadius: radius.full,
    backgroundColor: "#D9E8D8",
    alignItems: "center",
    justifyContent: "center",
  },
  largeAvatarText: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.text,
  },
  profileName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  profileMeta: {
    color: colors.muted,
    marginTop: 4,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
    marginTop: 24,
    marginBottom: 12,
  },
  settingCard: {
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
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: "#E0ECFF",
    alignItems: "center",
    justifyContent: "center",
  },
  settingTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
  },
  settingSubtitle: {
    color: colors.muted,
    marginTop: 4,
    fontSize: 13,
  },
  linkCard: {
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
  linkText: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
  },
});