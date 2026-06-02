import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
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
  getFloorMapFromRoom,
  parseRoom,
} from "../../data/mapAssets";
import { getRouteEstimate, resolveRoom } from "../../services/api";
import { colors } from "../../styles/colors";
import { radius } from "../../styles/radius";
import { RoomLocation, WalkEstimate } from "../../types/campus";

export default function MapScreen() {
  const [from, setFrom] = useState("MF105");
  const [to, setTo] = useState("ME401");
  const [loading, setLoading] = useState(false);
  const [fromLocation, setFromLocation] = useState<RoomLocation | null>(null);
  const [toLocation, setToLocation] = useState<RoomLocation | null>(null);
  const [route, setRoute] = useState<WalkEstimate | null>(null);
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

      if (routeResult.totalMinutes === null) {
        setError(routeResult.note || "Could not estimate this route.");
      }
    } catch {
      setError("Could not load campus navigation.");
    } finally {
      setLoading(false);
    }
  }

  const parsedTo = parseRoom(toLocation?.rawCode || to);
  const floorMap = getFloorMapFromRoom(toLocation?.rawCode || to);
  const campusMap = getCampusMap(toLocation?.campusName, toLocation?.rawCode || to);

  return (
    <SafeAreaView style={styles.screen}>
      <AppHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.kicker}>Campus navigation</Text>
            <Text style={styles.title}>Find your classroom</Text>
          </View>
        </View>

        <View style={styles.searchCard}>
          <Text style={styles.label}>From</Text>
          <View style={styles.inputBox}>
            <Ionicons name="locate-outline" size={20} color={colors.blue} />
            <TextInput
              value={from}
              onChangeText={setFrom}
              autoCapitalize="characters"
              placeholder="MF105"
              placeholderTextColor={colors.softMuted}
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>To</Text>
          <View style={styles.inputBox}>
            <Ionicons name="flag-outline" size={20} color={colors.blue} />
            <TextInput
              value={to}
              onChangeText={setTo}
              autoCapitalize="characters"
              placeholder="AR163"
              placeholderTextColor={colors.softMuted}
              style={styles.input}
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={handleFindRoute}>
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="walk-outline" size={20} color="#FFFFFF" />
                <Text style={styles.buttonText}>Find route</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {route && route.totalMinutes !== null && (
          <View style={styles.routeCard}>
            <View>
              <Text style={styles.routeLabel}>Estimated walk</Text>
              <Text style={styles.routeTime}>{route.totalMinutes} min</Text>
            </View>

            <View style={styles.routeIcon}>
              <Ionicons name="walk" size={30} color="#FFFFFF" />
            </View>

            <View style={styles.routeDetails}>
              <RouteInfo
                icon="git-branch-outline"
                label="Route type"
                value={formatLevel(route.level)}
              />
              <RouteInfo
                icon="business-outline"
                label="Campus / corridor"
                value={`${route.horizontalMinutes} min`}
              />
              <RouteInfo
                icon="swap-vertical-outline"
                label="Floors"
                value={`${route.verticalMinutes} min`}
              />
            </View>
          </View>
        )}

        {toLocation && (
          <View style={styles.roomCard}>
            <View style={styles.roomHeader}>
              <Text style={styles.sectionMini}>Destination</Text>
              <Text
                style={[
                  styles.statusPill,
                  !toLocation.recognized && styles.statusPillError,
                ]}
              >
                {toLocation.recognized ? "FOUND" : "UNKNOWN"}
              </Text>
            </View>

            <Text style={styles.roomTitle}>{toLocation.rawCode}</Text>

            <Text style={styles.roomMeta}>
              {toLocation.campusName}
              {parsedTo
                ? ` · Building ${parsedTo.building} · Floor ${parsedTo.floor}`
                : ""}
            </Text>

            {toLocation.note && (
              <Text style={styles.note}>{toLocation.note}</Text>
            )}
          </View>
        )}

        <Text style={styles.sectionTitle}>Campus overview</Text>
        <View style={styles.mapCard}>
          <Image
            source={campusMap}
            style={styles.mapImage}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.sectionTitle}>Destination floor</Text>

        {floorMap ? (
          <View style={styles.floorCard}>
            <Image
              source={floorMap}
              style={styles.floorImage}
              resizeMode="contain"
            />
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Ionicons
              name="map-outline"
              size={26}
              color={colors.softMuted}
            />
            <Text style={styles.emptyTitle}>No floor map found</Text>
            <Text style={styles.emptyText}>
              Try a room code like MF105, AR413, PC201, J003 or R010.
            </Text>
          </View>
        )}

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

function RouteInfo({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.routeInfo}>
      <Ionicons name={icon} size={18} color="#CBD5E1" />
      <Text style={styles.routeInfoLabel}>{label}</Text>
      <Text style={styles.routeInfoValue}>{value}</Text>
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
  const parsed = parseRoom(location.rawCode);

  return (
    <View style={styles.locationCard}>
      <View style={styles.locationTop}>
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
        <SmallMeta label="Building" value={parsed?.building || "-"} />
        <SmallMeta
          label="Floor"
          value={parsed?.floor !== undefined ? String(parsed.floor) : "-"}
        />
        <SmallMeta label="Campus" value={location.campusCode || "-"} />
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
  titleRow: {
    marginTop: 14,
  },
  kicker: {
    color: colors.blue,
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "900",
    marginTop: 4,
  },
  searchCard: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: 18,
    marginTop: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  label: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "900",
    marginBottom: 8,
    marginTop: 10,
  },
  inputBox: {
    height: 52,
    backgroundColor: "#F8FAFC",
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
  button: {
    height: 52,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 18,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
  },
  error: {
    color: colors.red,
    fontWeight: "800",
    marginTop: 12,
  },
  routeCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: 20,
    marginTop: 18,
  },
  routeLabel: {
    color: "#CBD5E1",
    fontWeight: "800",
  },
  routeTime: {
    color: "#FFFFFF",
    fontSize: 38,
    fontWeight: "900",
    marginTop: 4,
  },
  routeIcon: {
    position: "absolute",
    right: 20,
    top: 20,
    width: 58,
    height: 58,
    borderRadius: radius.lg,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  routeDetails: {
    marginTop: 20,
    gap: 10,
  },
  routeInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  routeInfoLabel: {
    flex: 1,
    color: "#CBD5E1",
    fontWeight: "700",
  },
  routeInfoValue: {
    color: "#FFFFFF",
    fontWeight: "900",
  },
  roomCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  roomHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sectionMini: {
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
  roomTitle: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "900",
    marginTop: 10,
  },
  roomMeta: {
    color: colors.muted,
    marginTop: 4,
    fontWeight: "700",
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
    marginTop: 22,
    marginBottom: 10,
  },
  mapCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
  },
  mapImage: {
    width: "100%",
    height: 260,
  },
  floorCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
    position: "relative",
  },
  floorImage: {
    width: "100%",
    height: 320,
  },
  pin: {
    position: "absolute",
    right: 28,
    top: 28,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 20,
    alignItems: "center",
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
    textAlign: "center",
    marginTop: 5,
    lineHeight: 18,
  },
  locationCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 12,
  },
  locationTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  locationLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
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