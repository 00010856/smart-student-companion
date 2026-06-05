import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppHeader from "../../components/AppHeader";
import {
  getCampusMap,
  getFloorMapFromLocation,
  isSameBuilding,
  isSameCampus,
} from "../../data/mapAssets";
import { getRouteEstimate, resolveRoom } from "../../services/api";
import { colors } from "../../styles/colors";
import { radius } from "../../styles/radius";
import { RoomLocation, WalkEstimate } from "../../types/campus";

export default function MapScreen() {
  const [from, setFrom] = useState("MF105");
  const [to, setTo] = useState("ME204");

  const [fromLocation, setFromLocation] = useState<RoomLocation | null>(null);
  const [toLocation, setToLocation] = useState<RoomLocation | null>(null);
  const [route, setRoute] = useState<WalkEstimate | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleFindRoute() {
    try {
      setLoading(true);
      setError("");

      const [fromResult, toResult, routeResult] = await Promise.all([
        resolveRoom(from),
        resolveRoom(to),
        getRouteEstimate(from, to),
      ]);

      setFromLocation(fromResult);
      setToLocation(toResult);
      setRoute(routeResult);

      if (!fromResult.recognized || !toResult.recognized) {
        setError("One or both room codes could not be recognized.");
      }

      if (routeResult.totalMinutes === null) {
        setError(routeResult.note || "Could not estimate this route.");
      }
    } catch {
      setError("Could not load campus navigation.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    handleFindRoute();
  }, []);

  const sameCampus = isSameCampus(fromLocation, toLocation);
  const sameBuilding = isSameBuilding(fromLocation, toLocation);
  const needsGoogleMaps =
    !!fromLocation &&
    !!toLocation &&
    fromLocation.recognized &&
    toLocation.recognized &&
    !sameCampus;

  const campusMap = getCampusMap(toLocation);
  const floorMap = getFloorMapFromLocation(toLocation);

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.title}>Campus Map</Text>

        <View style={styles.searchCard}>
          <RoomInput
            label="Current room"
            value={from}
            onChangeText={setFrom}
            icon="radio-button-on-outline"
          />

          <RoomInput
            label="Destination room"
            value={to}
            onChangeText={setTo}
            icon="location-outline"
          />

          <TouchableOpacity style={styles.button} onPress={handleFindRoute}>
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="navigate-outline" size={20} color="#FFFFFF" />
                <Text style={styles.buttonText}>Find route</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {route && route.totalMinutes !== null && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryTop}>
              <View>
                <Text style={styles.summaryLabel}>Estimated walk</Text>
                <Text style={styles.summaryTime}>{route.totalMinutes} min</Text>
              </View>

              <View style={styles.summaryIcon}>
                <Ionicons name="walk" size={28} color="#FFFFFF" />
              </View>
            </View>

            <View style={styles.summaryRows}>
              <SummaryRow
                icon="git-branch-outline"
                label="Route type"
                value={formatLevel(route.level)}
              />
              <SummaryRow
                icon="business-outline"
                label="Campus / corridor"
                value={`${route.horizontalMinutes} min`}
              />
              <SummaryRow
                icon="swap-vertical-outline"
                label="Floors"
                value={`${route.verticalMinutes} min`}
              />
            </View>
          </View>
        )}

        {needsGoogleMaps && (
          <View style={styles.googleCard}>
            <View style={styles.googleIcon}>
              <Ionicons name="map-outline" size={24} color="#FFFFFF" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.googleTitle}>Outdoor route needed</Text>
              <Text style={styles.googleText}>
                This route goes between campuses. Use Google Maps first, then
                follow the indoor floor map.
              </Text>
            </View>

            <TouchableOpacity style={styles.smallButton}>
              <Text style={styles.smallButtonText}>Open</Text>
            </TouchableOpacity>
          </View>
        )}

        <RouteStep
          number="1"
          title={
            needsGoogleMaps
              ? "Google Maps route"
              : sameBuilding
              ? "Inside the same building"
              : "Campus level route"
          }
          badge={needsGoogleMaps ? "Outdoor" : "Campus"}
        >
          <View style={styles.mapBox}>
            <Image source={campusMap} style={styles.mapImage} resizeMode="contain" />

            {!needsGoogleMaps && fromLocation && toLocation && (
              <>
                <View style={[styles.point, styles.startPoint]}>
                  <Text style={styles.pointText}>S</Text>
                </View>

                <View style={[styles.point, styles.endPoint]}>
                  <Text style={styles.pointText}>G</Text>
                </View>

                <View style={styles.dashedLine} />
              </>
            )}
          </View>

          <Text style={styles.stepText}>
            {needsGoogleMaps
              ? `${fromLocation?.campusName} → ${toLocation?.campusName}`
              : sameBuilding
              ? `Both rooms are in building ${toLocation?.building}. Use the floor map below.`
              : `Move from building ${fromLocation?.building || "-"} to building ${
                  toLocation?.building || "-"
                } inside ${toLocation?.campusName || "campus"}.`}
          </Text>
        </RouteStep>

        <RouteStep
          number="2"
          title={
            toLocation?.recognized
              ? `Building ${toLocation.building || "-"} · Floor ${
                  toLocation.floor ?? "-"
                }`
              : "Destination floor"
          }
          badge="Indoor"
        >
          {floorMap ? (
            <View style={styles.mapBox}>
              <Image
                source={floorMap}
                style={styles.mapImage}
                resizeMode="contain"
              />

              <View style={styles.roomMarker}>
                <Ionicons name="location" size={18} color="#FFFFFF" />
              </View>

              <View style={styles.roomLabel}>
                <Text style={styles.roomLabelText}>
                  GOAL: {toLocation?.rawCode || to}
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Ionicons name="map-outline" size={32} color={colors.softMuted} />
              <Text style={styles.emptyTitle}>No floor map found</Text>
              <Text style={styles.emptyText}>
                This building/floor image is not added yet.
              </Text>
            </View>
          )}

          <Text style={styles.stepText}>
            {floorMap
              ? `Find room ${toLocation?.rawCode || to} on this floor map.`
              : `Missing map for building ${toLocation?.building || "-"} floor ${
                  toLocation?.floor ?? "-"
                }.`}
          </Text>
        </RouteStep>

        {fromLocation && toLocation && (
          <>
            <Text style={styles.sectionTitle}>Route details</Text>

            <LocationCard title="Origin" location={fromLocation} />
            <LocationCard title="Destination" location={toLocation} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function RoomInput({
  label,
  value,
  onChangeText,
  icon,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  icon: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>

      <View style={styles.inputBox}>
        <Ionicons name={icon} size={20} color={colors.blue} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          autoCapitalize="characters"
          placeholder="MF105"
          placeholderTextColor={colors.softMuted}
          style={styles.input}
        />
      </View>
    </View>
  );
}

function RouteStep({
  number,
  title,
  badge,
  children,
}: {
  number: string;
  title: string;
  badge: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.stepCard}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepTitle}>
          {number}. {title}
        </Text>
        <Text style={styles.badge}>{badge}</Text>
      </View>

      {children}
    </View>
  );
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.summaryRow}>
      <Ionicons name={icon} size={18} color="#CBD5E1" />
      <Text style={styles.summaryRowLabel}>{label}</Text>
      <Text style={styles.summaryRowValue}>{value}</Text>
    </View>
  );
}

function LocationCard({
  title,
  location,
}: {
  title: string;
  location: RoomLocation;
}) {
  return (
    <View style={styles.locationCard}>
      <View style={styles.locationHeader}>
        <Text style={styles.locationLabel}>{title}</Text>

        <Text
          style={[
            styles.statusPill,
            !location.recognized && styles.statusPillError,
          ]}
        >
          {location.recognized ? "FOUND" : "UNKNOWN"}
        </Text>
      </View>

      <Text style={styles.locationCode}>{location.rawCode}</Text>
      <Text style={styles.locationMeta}>{location.campusName}</Text>

      <View style={styles.metaGrid}>
        <SmallMeta label="Campus" value={location.campusCode || "-"} />
        <SmallMeta label="Building" value={location.building || "-"} />
        <SmallMeta
          label="Floor"
          value={location.floor !== null ? String(location.floor) : "-"}
        />
        <SmallMeta
          label="Room"
          value={
            location.roomNumber !== null ? String(location.roomNumber) : "-"
          }
        />
      </View>

      {location.note && <Text style={styles.note}>{location.note}</Text>}
    </View>
  );
}

function SmallMeta({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.smallMeta}>
      <Text style={styles.smallLabel}>{label}</Text>
      <Text style={styles.smallValue}>{value}</Text>
    </View>
  );
}

function formatLevel(level: string) {
  return level
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 18,
  },
  content: {
    paddingBottom: 130,
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: colors.text,
    marginTop: 18,
    marginBottom: 16,
  },
  searchCard: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "900",
    color: colors.muted,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  inputBox: {
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 17,
    fontWeight: "800",
    color: colors.text,
  },
  button: {
    height: 52,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 16,
  },
  error: {
    color: colors.red,
    fontWeight: "800",
    marginTop: 12,
  },
  summaryCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: 20,
    marginTop: 16,
  },
  summaryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summaryLabel: {
    color: "#CBD5E1",
    fontWeight: "800",
  },
  summaryTime: {
    color: "#FFFFFF",
    fontSize: 38,
    fontWeight: "900",
    marginTop: 4,
  },
  summaryIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryRows: {
    marginTop: 18,
    gap: 10,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  summaryRowLabel: {
    flex: 1,
    color: "#CBD5E1",
    fontWeight: "700",
  },
  summaryRowValue: {
    color: "#FFFFFF",
    fontWeight: "900",
  },
  googleCard: {
    backgroundColor: "#EFF6FF",
    borderRadius: radius.xl,
    padding: 16,
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  googleIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  googleTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
  },
  googleText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  smallButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.full,
  },
  smallButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
  },
  stepCard: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
    marginTop: 18,
  },
  stepHeader: {
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  stepTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
    flex: 1,
  },
  badge: {
    backgroundColor: "#DBEAFE",
    color: colors.blue,
    fontSize: 12,
    fontWeight: "900",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    overflow: "hidden",
  },
  mapBox: {
    height: 260,
    backgroundColor: "#F8FAFC",
    position: "relative",
  },
  mapImage: {
    width: "100%",
    height: "100%",
  },
  point: {
    position: "absolute",
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  startPoint: {
    left: "26%",
    top: "50%",
    backgroundColor: colors.red,
  },
  endPoint: {
    right: "28%",
    top: "38%",
    backgroundColor: colors.blue,
  },
  pointText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 12,
  },
  dashedLine: {
    position: "absolute",
    left: "33%",
    right: "34%",
    top: "49%",
    borderTopWidth: 3,
    borderStyle: "dashed",
    borderColor: colors.blue,
  },
  roomMarker: {
    position: "absolute",
    left: "48%",
    top: "48%",
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.blue,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  roomLabel: {
    position: "absolute",
    left: "38%",
    top: "62%",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  roomLabelText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: "900",
  },
  stepText: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    padding: 16,
  },
  emptyCard: {
    height: 230,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
    marginTop: 10,
  },
  emptyText: {
    color: colors.muted,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 20,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
    marginTop: 24,
    marginBottom: 12,
  },
  locationCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 12,
  },
  locationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  locationLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  statusPill: {
    backgroundColor: "#DCFCE7",
    color: "#16A34A",
    fontSize: 10,
    fontWeight: "900",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    overflow: "hidden",
  },
  statusPillError: {
    backgroundColor: "#FEE2E2",
    color: "#DC2626",
  },
  locationCode: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
    marginTop: 10,
  },
  locationMeta: {
    color: colors.muted,
    marginTop: 4,
    fontWeight: "700",
  },
  metaGrid: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  smallMeta: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    borderRadius: radius.md,
    padding: 10,
  },
  smallLabel: {
    color: colors.softMuted,
    fontSize: 10,
    fontWeight: "900",
  },
  smallValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "900",
    marginTop: 4,
  },
  note: {
    color: colors.muted,
    marginTop: 10,
    fontSize: 12,
    lineHeight: 17,
  },
});