import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppHeader from "../../components/AppHeader";
import { colors } from "../../styles/colors";
import { radius } from "../../styles/radius";

const courses = [
  {
    id: "1",
    title: "Term Project 2 / Internship",
    code: "IMMAA1GC01",
    professor: "Project Supervisor",
    color: "#DDF3E8",
    accent: "#22C55E",
    resources: 4,
  },
  {
    id: "2",
    title: "Agile Requirements",
    code: "IMMGA1TD01",
    professor: "Nathalie Valles",
    color: "#DBEAFE",
    accent: "#2563EB",
    resources: 6,
  },
  {
    id: "3",
    title: "English",
    code: "IMMGA1TD02",
    professor: "Crystal Menninga",
    color: "#FDE7E7",
    accent: "#EF4444",
    resources: 3,
  },
];

export default function CoursesScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader />

      <View style={styles.pageTitleRow}>
        <View>
          <Text style={styles.kicker}>Course space</Text>
          <Text style={styles.title}>My Courses</Text>
        </View>

        <TouchableOpacity style={styles.addButton}>
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.summaryCard}>
          <View>
            <Text style={styles.summaryNumber}>3</Text>
            <Text style={styles.summaryText}>Active courses</Text>
          </View>

          <View style={styles.summaryIcon}>
            <Ionicons name="school-outline" size={28} color={colors.primary} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Current semester</Text>

        {courses.map((course) => (
          <TouchableOpacity
            key={course.id}
            style={[styles.courseCard, { backgroundColor: course.color }]}
          >
            <View style={[styles.courseAccent, { backgroundColor: course.accent }]} />

            <View style={{ flex: 1 }}>
              <Text style={styles.courseTitle}>{course.title}</Text>
              <Text style={styles.courseCode}>{course.code}</Text>

              <View style={styles.metaRow}>
                <Ionicons name="person-outline" size={14} color={colors.muted} />
                <Text style={styles.metaText}>{course.professor}</Text>
              </View>

              <View style={styles.metaRow}>
                <Ionicons name="folder-open-outline" size={14} color={colors.muted} />
                <Text style={styles.metaText}>{course.resources} resources</Text>
              </View>
            </View>

            <Ionicons name="chevron-forward" size={20} color={colors.muted} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 18,
  },
  pageTitleRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
  addButton: {
    width: 42,
    height: 42,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingBottom: 130,
  },
  summaryCard: {
    marginTop: 20,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  summaryNumber: {
    fontSize: 34,
    fontWeight: "900",
    color: colors.text,
  },
  summaryText: {
    color: colors.muted,
    fontWeight: "700",
  },
  summaryIcon: {
    width: 54,
    height: 54,
    borderRadius: radius.lg,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    marginTop: 24,
    marginBottom: 12,
    fontSize: 18,
    fontWeight: "900",
    color: colors.text,
  },
  courseCard: {
    borderRadius: radius.lg,
    padding: 18,
    marginBottom: 14,
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
  },
  courseAccent: {
    width: 5,
    height: 64,
    borderRadius: radius.full,
  },
  courseTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900",
  },
  courseCode: {
    color: colors.muted,
    marginTop: 4,
    fontWeight: "700",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  metaText: {
    color: colors.muted,
    fontSize: 13,
  },
});