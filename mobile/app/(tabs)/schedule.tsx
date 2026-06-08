import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  ImageSourcePropType,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { getRouteEstimate, resolveRoom } from "../../services/api";
import { RoomLocation, WalkEstimate } from "../../types/campus";
import {
  getCampusMap,
  getFloorMapFromLocation,
  isSameBuilding,
  isSameCampus,
} from "../../data/mapAssets";

const colors = {
  bg: "#FAF9FC",
  navy: "#071226",
  text: "#111827",
  muted: "#6B7280",
  border: "#E5E7EB",
  blue: "#2563EB",
  blueSoft: "#DBEAFE",
  card: "#FFFFFF",
  green: "#22C55E",
  red: "#EF4444",
};

const DEFAULT_FROM = "MF105";
const DEFAULT_TO = "ME204";

const GOOGLE_MAPS: Record<string, string> = {
  M: "https://maps.app.goo.gl/4Ta2GWnhxHg243Kt7",
  AR: "https://maps.app.goo.gl/k2aPuTDYdR3tJhNL8",
  AF: "https://maps.app.goo.gl/RucAiwWDcKiZ9D16A",
};

function googleRouteUrl(from?: RoomLocation | null, to?: RoomLocation | null) {
  const origin = from?.campusCode ? GOOGLE_MAPS[from.campusCode] : "";
  const destination = to?.campusCode ? GOOGLE_MAPS[to.campusCode] : "";

  if (!origin || !destination) return null;

  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    origin
  )}&destination=${encodeURIComponent(destination)}&travelmode=walking`;
}

function getBuildingLabel(location?: RoomLocation | null) {
  if (!location) return "Building";
  if (location.campusCode === "AR" && location.building === "AR") {
    return "Arsenal";
  }
  if (location.campusCode === "AF") {
    return "Anciennes Facultés";
  }
  if (location.campusCode === "M") {
    return `Building ${location.building ?? ""}`;
  }
  return location.building ? `Building ${location.building}` : "Building";
}

function getRoomLabel(location?: RoomLocation | null) {
  if (!location) return "";
  return location.code ?? location.rawCode ?? "";
}

function StepCard({
  index,
  title,
  badge,
  image,
  description,
  children,
}: {
  index: number;
  title: string;
  badge: "Indoor" | "Outdoor";
  image?: ImageSourcePropType | null;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <View style={styles.stepCard}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepTitle}>
          {index}. {title}
        </Text>

        <View
          style={[
            styles.badge,
            badge === "Indoor" ? styles.indoorBadge : styles.outdoorBadge,
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              badge === "Indoor" ? styles.indoorText : styles.outdoorText,
            ]}
          >
            {badge}
          </Text>
        </View>
      </View>

      {image ? (
        <View style={styles.imageWrap}>
          <Image source={image} style={styles.mapImage} resizeMode="cover" />
          {children}
        </View>
      ) : (
        <View style={styles.emptyMap}>
          <Ionicons name="map-outline" size={42} color="#9CA3AF" />
          <Text style={styles.emptyTitle}>No floor map found</Text>
          <Text style={styles.emptyText}>
            This building/floor image is not added yet.
          </Text>
        </View>
      )}

      <Text style={styles.stepDescription}>{description}</Text>
    </View>
  );
}

function CampusMarkers({
  from,
  to,
}: {
  from?: RoomLocation | null;
  to?: RoomLocation | null;
}) {
  if (!from || !to) return null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.pin, styles.startPin, { left: "29%", top: "44%" }]}>
        <Text style={styles.pinText}>S</Text>
      </View>

      <View style={styles.dashedLine} />

      <View style={[styles.pin, styles.goalPin, { left: "67%", top: "34%" }]}>
        <Text style={styles.pinText}>G</Text>
      </View>
    </View>
  );
}

function GoalMarker({ label }: { label: string }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={styles.goalMarker}>
        <Ionicons name="location" size={28} color="#FFFFFF" />
      </View>
      <View style={styles.goalLabel}>
        <Text style={styles.goalLabelText}>GOAL: {label}</Text>
      </View>
    </View>
  );
}

export default function MapScreen() {
  const [fromCode, setFromCode] = useState(DEFAULT_FROM);
  const [toCode, setToCode] = useState(DEFAULT_TO);

  const [origin, setOrigin] = useState<RoomLocation | null>(null);
  const [destination, setDestination] = useState<RoomLocation | null>(null);
  const [estimate, setEstimate] = useState<WalkEstimate | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadRoute(from = fromCode, to = toCode) {
    try {
      setLoading(true);

      const [fromLocation, toLocation, route] = await Promise.all([
        resolveRoom(from),
        resolveRoom(to),
        getRouteEstimate(from, to),
      ]);

      console.log("ORIGIN", fromLocation);
      console.log("DESTINATION", toLocation);

      setOrigin(fromLocation);
      setDestination(toLocation);
      setEstimate(route);
    } catch (error) {
      console.log("Map route error:", error);
      setOrigin(null);
      setDestination(null);
      setEstimate(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRoute(DEFAULT_FROM, DEFAULT_TO);
  }, []);

  const sameBuilding = useMemo(
    () => isSameBuilding(origin, destination),
    [origin, destination]
  );

  const sameCampus = useMemo(
    () => isSameCampus(origin, destination),
    [origin, destination]
  );

  const differentCampus = useMemo(() => {
    if (!origin || !destination) return false;
    return origin.campusCode !== destination.campusCode;
  }, [origin, destination]);

  const destinationFloorMap = useMemo(
    () => getFloorMapFromLocation(destination),
    [destination]
  );

  const originFloorMap = useMemo(
    () => getFloorMapFromLocation(origin),
    [origin]
  );

  const campusMap = useMemo(() => {
    if (destination) return getCampusMap(destination);
    if (origin) return getCampusMap(origin);
    return null;
  }, [origin, destination]);

  const googleUrl = googleRouteUrl(origin, destination);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>J</Text>
          </View>
          <Text style={styles.name}>Jeeyun</Text>
          <TouchableOpacity style={styles.bell}>
            <Ionicons name="notifications-outline" size={24} color={colors.navy} />
          </TouchableOpacity>
        </View>

        <View style={styles.searchCard}>
          <View style={styles.inputRow}>
            <Ionicons name="radio-button-on" size={18} color={colors.green} />
            <TextInput
              value={fromCode}
              onChangeText={setFromCode}
              placeholder="From room, e.g. MF105"
              style={styles.input}
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.inputRow}>
            <Ionicons name="location" size={18} color={colors.blue} />
            <TextInput
              value={toCode}
              onChangeText={setToCode}
              placeholder="To room, e.g. AR163"
              style={styles.input}
              autoCapitalize="characters"
            />
          </View>

          <TouchableOpacity style={styles.searchButton} onPress={() => loadRoute()}>
            <Ionicons name="navigate-outline" size={18} color="#FFFFFF" />
            <Text style={styles.searchButtonText}>
              {loading ? "Loading..." : "Find Route"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Ionicons name="walk" size={22} color={colors.blue} />
            <View>
              <Text style={styles.summaryLabel}>Estimated time</Text>
              <Text style={styles.summaryValue}>
                {estimate?.totalMinutes ?? "-"} min walking
              </Text>
            </View>
          </View>

          <View style={styles.summaryItemRight}>
            <Text style={styles.summaryLabel}>Level</Text>
            <Text style={styles.summaryValue}>{estimate?.level ?? "-"}</Text>
          </View>
        </View>

        {origin && destination && (
          <View style={styles.routeTitleCard}>
            <Text style={styles.routeTitle}>
              {getRoomLabel(origin)} → {getRoomLabel(destination)}
            </Text>
            <Text style={styles.routeSubtitle}>
              {origin.campusName} → {destination.campusName}
            </Text>
          </View>
        )}

        {sameBuilding && (
          <StepCard
            index={1}
            title={`${getBuildingLabel(destination)} • Floor ${
              destination?.floor ?? "-"
            }`}
            badge="Indoor"
            image={destinationFloorMap || originFloorMap}
            description={`Walk inside the same building to room ${getRoomLabel(
              destination
            )}.`}
          >
            <GoalMarker label={getRoomLabel(destination)} />
          </StepCard>
        )}

        {sameCampus && !sameBuilding && (
          <>
            <StepCard
              index={1}
              title="Campus Level"
              badge="Outdoor"
              image={campusMap}
              description={`Move from building ${
                origin?.building ?? "-"
              } to building ${
                destination?.building ?? "-"
              } inside ${destination?.campusName}.`}
            >
              <CampusMarkers from={origin} to={destination} />
            </StepCard>

            <StepCard
              index={2}
              title={`${getBuildingLabel(destination)} • Floor ${
                destination?.floor ?? "-"
              }`}
              badge="Indoor"
              image={destinationFloorMap}
              description={`Go to room ${getRoomLabel(destination)}.`}
            >
              <GoalMarker label={getRoomLabel(destination)} />
            </StepCard>
          </>
        )}

        {differentCampus && (
          <>
            <View style={styles.googleCard}>
              <View style={styles.googleIcon}>
                <Ionicons name="map-outline" size={26} color={colors.blue} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.googleTitle}>Google Maps Route</Text>
                <Text style={styles.googleText}>
                  {origin?.campusName} → {destination?.campusName}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.openButton}
                onPress={() => {
                  if (googleUrl) Linking.openURL(googleUrl);
                }}
              >
                <Text style={styles.openButtonText}>Open</Text>
              </TouchableOpacity>
            </View>

            <StepCard
              index={1}
              title="Campus Route"
              badge="Outdoor"
              image={campusMap}
              description={`${origin?.campusName} → ${destination?.campusName}. Use Google Maps for the outdoor route.`}
            />

            <StepCard
              index={2}
              title={`${getBuildingLabel(destination)} • Floor ${
                destination?.floor ?? "-"
              }`}
              badge="Indoor"
              image={destinationFloorMap}
              description={`After arriving, go to room ${getRoomLabel(
                destination
              )}.`}
            >
              <GoalMarker label={getRoomLabel(destination)} />
            </StepCard>
          </>
        )}

        {!origin || !destination ? (
          <View style={styles.emptyState}>
            <Ionicons name="alert-circle-outline" size={38} color={colors.muted} />
            <Text style={styles.emptyTitle}>No route loaded</Text>
            <Text style={styles.emptyText}>
              Search with room codes like MF105, ME204, AR163, PC201, J003, or
              R010.
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 14,
    paddingBottom: 22,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#DCEFD9",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.navy,
  },
  name: {
    marginLeft: 16,
    fontSize: 34,
    fontWeight: "900",
    color: colors.navy,
    flex: 1,
  },
  bell: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  searchCard: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 18,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 10,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  searchButton: {
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  searchButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 15,
  },
  summaryCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  summaryItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  summaryItemRight: {
    alignItems: "flex-end",
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
    color: colors.muted,
    letterSpacing: 0.5,
  },
  summaryValue: {
    fontSize: 17,
    fontWeight: "900",
    color: colors.navy,
    marginTop: 3,
  },
  routeTitleCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    marginBottom: 18,
  },
  routeTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: colors.navy,
  },
  routeSubtitle: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: "700",
    color: colors.muted,
  },
  stepCard: {
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    marginBottom: 22,
  },
  stepHeader: {
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stepTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: "900",
    color: colors.navy,
  },
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    marginLeft: 10,
  },
  indoorBadge: {
    backgroundColor: colors.blueSoft,
  },
  outdoorBadge: {
    backgroundColor: "#DCFCE7",
  },
  badgeText: {
    fontSize: 14,
    fontWeight: "900",
  },
  indoorText: {
    color: colors.blue,
  },
  outdoorText: {
    color: "#16A34A",
  },
  imageWrap: {
    height: 265,
    position: "relative",
    backgroundColor: "#F3F4F6",
  },
  mapImage: {
    width: "100%",
    height: "100%",
  },
  stepDescription: {
    padding: 18,
    fontSize: 17,
    lineHeight: 25,
    fontWeight: "600",
    color: colors.muted,
  },
  emptyMap: {
    height: 265,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    backgroundColor: "#FFFFFF",
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 23,
    fontWeight: "900",
    color: colors.navy,
    textAlign: "center",
  },
  emptyText: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: "600",
    color: colors.muted,
    textAlign: "center",
    lineHeight: 23,
  },
  pin: {
    position: "absolute",
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 5,
    borderColor: "#FFFFFF",
  },
  startPin: {
    backgroundColor: colors.red,
  },
  goalPin: {
    backgroundColor: colors.blue,
  },
  pinText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "900",
  },
  dashedLine: {
    position: "absolute",
    left: "35%",
    top: "45%",
    width: "30%",
    borderTopWidth: 4,
    borderStyle: "dashed",
    borderTopColor: colors.blue,
  },
  goalMarker: {
    position: "absolute",
    left: "48%",
    top: "47%",
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.blue,
    borderWidth: 5,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  goalLabel: {
    position: "absolute",
    left: "38%",
    top: "69%",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  goalLabelText: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.navy,
  },
  googleCard: {
    backgroundColor: colors.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },
  googleIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.blueSoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  googleTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.navy,
  },
  googleText: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: "600",
    color: colors.muted,
  },
  openButton: {
    backgroundColor: colors.navy,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },
  openButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
  },
  emptyState: {
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 28,
    alignItems: "center",
  },
});