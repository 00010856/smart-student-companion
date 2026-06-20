import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Linking,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppHeader from "../../components/AppHeader";
import {
    API_BASE,
    CourseMaterial,
    CourseMaterialDetail,
    getCourseMaterials,
    getNotifications,
    scrapeCourseMaterials,
} from "../../services/api";
import { useColors } from "../../styles/colors";
import { radius } from "../../styles/radius";

type Colors = ReturnType<typeof useColors>;
type Styles = ReturnType<typeof makeStyles>;

export default function CourseMaterialScreen() {
    const colors = useColors();
    const styles = useMemo(() => makeStyles(colors), [colors]);

    const params = useLocalSearchParams<{
        courseName?: string;
        room?: string;
        campus?: string;
        nextStart?: string;
        nextEnd?: string;
        sessionCount?: string;
    }>();

    const courseName = String(params.courseName || "");

    const [courseDetail, setCourseDetail] =
        useState<CourseMaterialDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);

    const materials = courseDetail?.materials ?? [];
    const professors = courseDetail?.professors ?? [];
    const progress = courseDetail?.progressPercent ?? 0;
    const completedSessions = courseDetail?.completedSessions ?? 0;
    const totalSessions = courseDetail?.totalSessions ?? 0;

    async function loadMaterials() {
        if (!courseName) return;

        setLoading(true);

        try {
            const data = await getCourseMaterials(courseName);
            setCourseDetail(data);
        } finally {
            setLoading(false);
        }
    }

    async function handleSync() {
        if (!courseName || syncing) return;

        setSyncing(true);

        try {
            const beforeCount = materials.length;

            await scrapeCourseMaterials(courseName);

            for (let i = 0; i < 10; i++) {
                await new Promise((resolve) =>
                    setTimeout(resolve, 2000)
                );

                const updatedDetail =
                    await getCourseMaterials(courseName);

                const updatedMaterials =
                    updatedDetail?.materials ?? [];

                if (
                    updatedDetail &&
                    updatedMaterials.length > beforeCount
                ) {
                    setCourseDetail(updatedDetail);
                    break;
                }

                const notifications =
                    await getNotifications();

                const materialUpdated =
                    notifications.some((n) => {
                        const msg =
                            n.message.toLowerCase();

                        return (
                            msg.includes("material") &&
                            (
                                msg.includes("found") ||
                                msg.includes("updated") ||
                                msg.includes("inserted") ||
                                msg.includes("no new")
                            )
                        );
                    });

                if (materialUpdated) {
                    setCourseDetail(updatedDetail);
                    break;
                }
            }

            await loadMaterials();
        } catch (error) {
            console.log(
                "Failed to sync materials",
                error
            );
        } finally {
            setSyncing(false);
        }
    }

    useEffect(() => {
        loadMaterials();
    }, [courseName]);

    const progressWidth = `${Math.max(0, Math.min(progress, 100))}%` as `${number}%`;

    return (
        <SafeAreaView style={styles.screen}>
            <AppHeader />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.content}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={loadMaterials} />
                }
            >
                <View style={styles.backRow}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="chevron-back" size={28} color={colors.blue} />
                    </TouchableOpacity>
                </View>

                <Text style={styles.courseCode}>COURSE</Text>
                <Text style={styles.title}>
                    {courseDetail?.courseName || courseName}
                </Text>

                <View style={styles.metaRow}>
                    {!!params.room && (
                        <>
                            <Ionicons
                                name="location-outline"
                                size={15}
                                color={colors.muted}
                            />
                            <Text style={styles.metaText}>{params.room}</Text>
                        </>
                    )}
                </View>

                <View style={styles.infoCard}>
                    <Text style={styles.cardLabel}>COURSE PROGRESS</Text>

                    <Text style={styles.infoValue}>{progress}%</Text>

                    <Text style={styles.infoText}>
                        {completedSessions} of {totalSessions} sessions completed.
                    </Text>

                    <View style={styles.progressTrack}>
                        <View
                            style={[
                                styles.progressFill,
                                { width: progressWidth },
                            ]}
                        />
                    </View>
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Learning Materials</Text>

                    <TouchableOpacity
                        onPress={handleSync}
                        disabled={syncing}
                        style={{ opacity: syncing ? 0.5 : 1 }}
                    >
                        <Text style={styles.viewAll}>
                            {syncing ? "Syncing..." : "Sync Moodle"}
                        </Text>
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <ActivityIndicator style={{ marginTop: 24 }} />
                ) : materials.length > 0 ? (
                    materials.map((material, index) => (
                        <MaterialCard
                            key={`${material.path}-${index}`}
                            material={material}
                            colors={colors}
                            styles={styles}
                        />
                    ))
                ) : (
                    <View style={styles.emptyCard}>
                        <Ionicons
                            name="folder-open-outline"
                            size={32}
                            color={colors.muted}
                        />
                        <Text style={styles.emptyTitle}>No materials found</Text>
                        <Text style={styles.emptyText}>
                            Tap "Sync Moodle" to retrieve materials for this course.
                        </Text>
                    </View>
                )}

                <Text style={styles.sectionTitle}>Primary Instructor</Text>

                {professors.length > 0 ? (
                    professors.map((professor) => (
                        <View key={professor} style={styles.teacherCard}>
                            <View style={styles.teacherAvatar}>
                                <Ionicons name="person" size={22} color="#FFFFFF" />
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={styles.teacherName}>{professor}</Text>
                                <Text style={styles.teacherMeta}>Course Instructor</Text>
                            </View>
                        </View>
                    ))
                ) : (
                    <View style={styles.emptyCard}>
                        <Ionicons name="person-outline" size={32} color={colors.muted} />
                        <Text style={styles.emptyTitle}>Instructor not available</Text>
                        <Text style={styles.emptyText}>
                            No professor information found for this course.
                        </Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

function MaterialCard({
    material,
    colors,
    styles,
}: {
    material: CourseMaterial;
    colors: Colors;
    styles: Styles;
}) {
    const fileName = material.path.split("/").pop() || material.name;
    const type = getMaterialType(fileName);

    function openMaterial() {
        const url = `${API_BASE}/${encodeURI(material.path)}`;
        Linking.openURL(url);
    }

    return (
        <TouchableOpacity style={styles.materialCard} onPress={openMaterial}>
            <View style={[styles.fileIcon, { backgroundColor: type.bg }]}>
                <Ionicons name={type.icon as any} size={20} color={type.color} />
            </View>

            <View style={{ flex: 1 }}>
                <Text style={styles.materialTitle} numberOfLines={1}>
                    {fileName}
                </Text>
                <Text style={styles.materialMeta}>{type.label}</Text>
            </View>

            <Ionicons name={type.action as any} size={20} color={colors.muted} />
        </TouchableOpacity>
    );
}

function getMaterialType(fileName: string) {
    const lower = fileName.toLowerCase();

    if (lower.endsWith(".pdf")) {
        return {
            label: "PDF",
            icon: "document-text-outline",
            action: "download-outline",
            color: "#EF4444",
            bg: "#FEE2E2",
        };
    }

    if (lower.endsWith(".doc") || lower.endsWith(".docx")) {
        return {
            label: "Document",
            icon: "document-outline",
            action: "download-outline",
            color: "#64748B",
            bg: "#F1F5F9",
        };
    }

    if (lower.includes("http") || lower.includes("www")) {
        return {
            label: "External Link",
            icon: "link-outline",
            action: "open-outline",
            color: "#2563EB",
            bg: "#DBEAFE",
        };
    }

    return {
        label: "Course Material",
        icon: "folder-outline",
        action: "download-outline",
        color: "#64748B",
        bg: "#F1F5F9",
    };
}

function makeStyles(colors: Colors) {
    return StyleSheet.create({
        screen: {
            flex: 1,
            backgroundColor: colors.bg,
            paddingHorizontal: 18,
        },
        content: {
            paddingBottom: 130,
        },
        backRow: {
            marginTop: 12,
            marginBottom: 12,
        },
        courseCode: {
            color: colors.blue,
            fontSize: 11,
            fontWeight: "900",
            marginTop: 16,
            letterSpacing: 0.5,
        },
        title: {
            color: colors.text,
            fontSize: 28,
            fontWeight: "900",
            marginTop: 6,
        },
        metaRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginTop: 8,
            marginBottom: 18,
        },
        metaText: {
            color: colors.muted,
            fontSize: 13,
            fontWeight: "700",
            marginRight: 12,
        },
        infoCard: {
            backgroundColor: colors.card,
            borderRadius: radius.lg,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 14,
        },
        cardLabel: {
            color: colors.muted,
            fontSize: 11,
            fontWeight: "900",
        },
        infoValue: {
            color: colors.text,
            fontSize: 30,
            fontWeight: "900",
            marginTop: 6,
        },
        infoText: {
            color: colors.muted,
            fontSize: 13,
            fontWeight: "700",
            marginTop: 4,
        },
        progressTrack: {
            height: 6,
            backgroundColor: colors.border,
            borderRadius: 999,
            marginTop: 14,
            overflow: "hidden",
        },
        progressFill: {
            height: 6,
            backgroundColor: colors.blue,
            borderRadius: 999,
        },
        twoColumn: {
            flexDirection: "row",
            gap: 12,
            marginBottom: 20,
        },
        smallCard: {
            flex: 1,
            backgroundColor: colors.card,
            borderRadius: radius.lg,
            padding: 14,
            borderWidth: 1,
            borderColor: colors.border,
        },
        smallCardActive: {
            flex: 1,
            backgroundColor: colors.card,
            borderRadius: radius.lg,
            padding: 14,
            borderWidth: 1,
            borderColor: colors.border,
            borderLeftWidth: 4,
            borderLeftColor: colors.blue,
        },
        placeholderTitle: {
            color: colors.text,
            fontSize: 15,
            fontWeight: "900",
            marginTop: 10,
        },
        placeholderText: {
            color: colors.muted,
            fontSize: 12,
            fontWeight: "700",
            marginTop: 4,
        },
        sectionHeader: {
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 10,
        },
        sectionTitle: {
            flex: 1,
            color: colors.text,
            fontSize: 17,
            fontWeight: "900",
            marginBottom: 10,
        },
        viewAll: {
            color: colors.blue,
            fontSize: 12,
            fontWeight: "900",
        },
        materialCard: {
            backgroundColor: colors.card,
            borderRadius: radius.lg,
            padding: 14,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 10,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
        },
        fileIcon: {
            width: 40,
            height: 40,
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
        },
        materialTitle: {
            color: colors.text,
            fontSize: 14,
            fontWeight: "900",
        },
        materialMeta: {
            color: colors.muted,
            fontSize: 12,
            marginTop: 3,
            fontWeight: "700",
        },
        emptyCard: {
            backgroundColor: colors.card,
            borderRadius: radius.lg,
            padding: 20,
            borderWidth: 1,
            borderColor: colors.border,
            alignItems: "center",
            marginBottom: 18,
        },
        emptyTitle: {
            color: colors.text,
            fontSize: 16,
            fontWeight: "900",
            marginTop: 8,
        },
        emptyText: {
            color: colors.muted,
            fontSize: 13,
            marginTop: 4,
            textAlign: "center",
        },
        teacherCard: {
            backgroundColor: colors.card,
            borderRadius: radius.lg,
            padding: 14,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 10,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
        },
        teacherAvatar: {
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center",
        },
        teacherName: {
            color: colors.text,
            fontSize: 15,
            fontWeight: "900",
        },
        teacherMeta: {
            color: colors.muted,
            fontSize: 12,
            fontWeight: "700",
            marginTop: 3,
        },
    });
}