import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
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
  getCampusOverviewMap,
  getFloorMapFromLocation,
  getRoomMarker,
  isSameBuilding,
  isSameCampus,
  SvgMapComponent,
} from "../../data/mapAssets";
import { getRouteEstimate, resolveRoom } from "../../services/api";
import { colors } from "../../styles/colors";
import { radius } from "../../styles/radius";
import { RoomLocation, WalkEstimate } from "../../types/campus";
import { WebView } from "react-native-webview";
import { buildGoogleMapsUrl } from "../../utils/googleMaps";

export default function MapScreen() {
  const [from, setFrom] = useState("MF105");
  const [to, setTo] = useState("ME204");

  const [fromLocation, setFromLocation] = useState<RoomLocation | null>(null);
  const [toLocation, setToLocation] = useState<RoomLocation | null>(null);
  const [route, setRoute] = useState<WalkEstimate | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [modalMap, setModalMap] = useState<SvgMapComponent | null>(null);
  const [modalTitle, setModalTitle] = useState("");
  const [zoom, setZoom] = useState(1);

  const [googleMapsUrl, setGoogleMapsUrl] = useState<string | null>(null);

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

      const isCrossCampus =
        fromResult.recognized &&
        toResult.recognized &&
        fromResult.campusCode !== toResult.campusCode;

      if (isCrossCampus) {
        const url = await buildGoogleMapsUrl({
          fromLocation: fromResult,
          toLocation: toResult,
          useCurrentLocation: true,
        });

        setGoogleMapsUrl(url);
      } else {
        setGoogleMapsUrl(null);
      }

      if (!fromResult.recognized || !toResult.recognized) {
        setError("One or both room codes could not be recognized.");
      } else if (routeResult.totalMinutes === null) {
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

  const fromMap = getFloorMapFromLocation(fromLocation);
  const toMap = getFloorMapFromLocation(toLocation);
  const campusOverviewMap = getCampusOverviewMap(toLocation || fromLocation);

  const fromMarker = getRoomMarker(fromLocation);
  const toMarker = getRoomMarker(toLocation);

  function openMap(map: SvgMapComponent | null, title: string) {
    if (!map) return;
    setZoom(1);
    setModalMap(() => map);
    setModalTitle(title);
  }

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

        {route?.totalMinutes !== null && route && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Estimated walk</Text>
            <Text style={styles.summaryTime}>{route.totalMinutes} min</Text>
            <Text style={styles.summaryMeta}>
              {formatLevel(route.level)} · {route.horizontalMinutes} min
              corridor · {route.verticalMinutes} min floors
            </Text>
          </View>
        )}

        {needsGoogleMaps ? (
          <>
            {googleMapsUrl && (
              <View style={styles.stepCard}>
                <View style={styles.stepHeader}>
                  <Text style={styles.stepTitle}>1. Google Maps Route</Text>
                  <Text style={styles.badge}>Outdoor</Text>
                </View>

                <View style={styles.googleMapBox}>
                  <WebView source={{ uri: googleMapsUrl }} />
                </View>

                <Text style={styles.stepText}>
                  Use this walking route to reach the destination campus, then follow the
                  indoor floor map below.
                </Text>
              </View>
            )}

            <MapStep
              number="2"
              title={`Floor map · ${toLocation?.rawCode || to}`}
              badge="Indoor"
              map={toMap}
              onOpen={() => openMap(toMap, `${toLocation?.rawCode || to}`)}
              goalMarker={toMarker}
              goalLabel={toLocation?.rawCode || to}
              description={
                toMap
                  ? `After arriving at ${toLocation?.campusName}, find room ${toLocation?.rawCode || to
                  } on this floor map.`
                  : `Missing map for building ${toLocation?.building || "-"
                  } floor ${toLocation?.floor ?? "-"}.`
              }
            />
          </>
        ) : (
          <>
            {sameCampus && !sameBuilding && (
              <CampusOverviewStep
                number="1"
                title="Campus overview"
                image={campusOverviewMap}
                fromLocation={fromLocation}
                toLocation={toLocation}
                description={`Move from building ${fromLocation?.building || "-"
                  } to building ${toLocation?.building || "-"} inside ${toLocation?.campusName || "campus"
                  }.`}
              />
            )}

            <MapStep
              number={sameCampus && !sameBuilding ? "2" : "1"}
              title={`Floor map· ${toLocation?.rawCode || to}`}
              badge="Indoor"
              map={sameBuilding ? toMap || fromMap : toMap}
              onOpen={() =>
                openMap(
                  sameBuilding ? toMap || fromMap : toMap,
                  `${toLocation?.rawCode || to}`
                )
              }
              startMarker={sameBuilding ? fromMarker : undefined}
              goalMarker={toMarker}
              startLabel={fromLocation?.rawCode || from}
              goalLabel={toLocation?.rawCode || to}
              description={
                sameBuilding
                  ? `Walk inside the same building to room ${toLocation?.rawCode || to
                  }.`
                  : toMap
                    ? `Find room ${toLocation?.rawCode || to
                    } on this floor map.`
                    : `Missing map for building ${toLocation?.building || "-"
                    } floor ${toLocation?.floor ?? "-"}.`
              }
            />
          </>
        )}

        {fromLocation && toLocation && (
          <>
            <Text style={styles.sectionTitle}>Route details</Text>
            <LocationCard title="Origin" location={fromLocation} />
            <LocationCard title="Destination" location={toLocation} />
          </>
        )}
      </ScrollView>

      <MapModal
        title={modalTitle}
        MapComponent={modalMap}
        zoom={zoom}
        setZoom={setZoom}
        onClose={() => setModalMap(null)}
      />
    </SafeAreaView>
  );
}

function GoogleRouteStep({
  number,
  fromLocation,
  toLocation,
}: {
  number: string;
  fromLocation: RoomLocation | null;
  toLocation: RoomLocation | null;
}) {
  return (
    <View style={styles.stepCard}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepTitle}>{number}. Google Maps route</Text>
        <Text style={styles.badge}>Outdoor</Text>
      </View>

      <View style={styles.googleStepBody}>
        <View style={styles.googleIconCircle}>
          <Ionicons name="navigate" size={34} color="#FFFFFF" />
        </View>

        <Text style={styles.googleStepTitle}>
          {fromLocation?.campusName || "Current location"} →{" "}
          {toLocation?.campusName || "Destination campus"}
        </Text>

        <Text style={styles.googleStepText}>
          Open Google Maps for this route and then follow the floor map.
        </Text>

        <TouchableOpacity
          style={styles.openButton}
          onPress={() =>
            openGoogleMapsRoute({
              fromLocation,
              toLocation,
              useCurrentLocation: true,
            })
          }
        >
          <Ionicons name="map-outline" size={18} color="#FFFFFF" />
          <Text style={styles.openButtonText}>Open Google Maps</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function CampusOverviewStep({
  number,
  title,
  image,
  fromLocation,
  toLocation,
  description,
}: {
  number: string;
  title: string;
  image: any;
  fromLocation: RoomLocation | null;
  toLocation: RoomLocation | null;
  description: string;
}) {
  return (
    <View style={styles.stepCard}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepTitle}>
          {number}. {title}
        </Text>

        <Text style={styles.badge}>Campus</Text>
      </View>

      <View style={styles.mapBox}>
        <Image source={image} style={styles.mapImage} resizeMode="contain" />

        {fromLocation && toLocation && (
          <>
            <View style={[styles.overviewMarker, styles.startOverviewMarker]}>
              <Text style={styles.overviewMarkerText}>S</Text>
            </View>

            <View style={styles.overviewRoute} />

            <View style={[styles.overviewMarker, styles.goalOverviewMarker]}>
              <Text style={styles.overviewMarkerText}>G</Text>
            </View>
          </>
        )}
      </View>

      <Text style={styles.stepText}>{description}</Text>
    </View>
  );
}

function MapStep({
  number,
  title,
  badge,
  map,
  onOpen,
  startMarker,
  goalMarker,
  startLabel,
  goalLabel,
  description,
}: {
  number: string;
  title: string;
  badge: string;
  map: SvgMapComponent | null;
  onOpen: () => void;
  startMarker?: { x: number; y: number } | null;
  goalMarker?: { x: number; y: number } | null;
  startLabel?: string;
  goalLabel?: string;
  description: string;
}) {
  const MapComponent = map;

  return (
    <View style={styles.stepCard}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepTitle}>
          {number}. {title}
        </Text>

        <Text style={styles.badge}>{badge}</Text>
      </View>

      {MapComponent ? (
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.mapBox}
          onPress={onOpen}
        >
          <MapComponent width="100%" height="100%" />

          {startMarker && (
            <Pin
              marker={startMarker}
              label={startLabel || "START"}
              type="start"
            />
          )}

          {goalMarker && (
            <Pin marker={goalMarker} label={goalLabel || "GOAL"} type="goal" />
          )}

          {startMarker && goalMarker && <DashedRoute />}
        </TouchableOpacity>
      ) : (
        <View style={styles.emptyCard}>
          <Ionicons name="map-outline" size={32} color={colors.softMuted} />
          <Text style={styles.emptyTitle}>No floor map found</Text>
          <Text style={styles.emptyText}>
            This floor map is not added yet.
          </Text>
        </View>
      )}

      <Text style={styles.stepText}>{description}</Text>
    </View>
  );
}

function Pin({
  marker,
  label,
  type,
}: {
  marker: { x: number; y: number };
  label: string;
  type: "start" | "goal";
}) {
  return (
    <>
      <View
        style={[
          styles.pin,
          type === "start" ? styles.startPin : styles.goalPin,
          {
            left: `${marker.x}%`,
            top: `${marker.y}%`,
          },
        ]}
      >
        <Text style={styles.pinText}>{type === "start" ? "S" : "G"}</Text>
      </View>

      <View
        style={[
          styles.pinLabel,
          {
            left: `${Math.max(marker.x - 8, 2)}%`,
            top: `${Math.min(marker.y + 8, 88)}%`,
          },
        ]}
      >
        <Text style={styles.pinLabelText}>{label}</Text>
      </View>
    </>
  );
}

function DashedRoute() {
  return <View style={styles.dashedRoute} />;
}

function MapModal({
  title,
  MapComponent,
  zoom,
  setZoom,
  onClose,
}: {
  title: string;
  MapComponent: SvgMapComponent | null;
  zoom: number;
  setZoom: (v: number) => void;
  onClose: () => void;
}) {
  if (!MapComponent) return null;

  return (
    <Modal visible transparent animationType="slide">
      <View style={styles.modalScreen}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{title}</Text>

          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={28} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.zoomControls}>
          <TouchableOpacity
            style={styles.zoomButton}
            onPress={() => setZoom(Math.max(1, zoom - 0.25))}
          >
            <Text style={styles.zoomText}>−</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.zoomButton}
            onPress={() => setZoom(Math.min(3, zoom + 0.25))}
          >
            <Text style={styles.zoomText}>+</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          maximumZoomScale={3}
          minimumZoomScale={1}
          contentContainerStyle={styles.modalScrollContent}
        >
          <View
            style={[
              styles.modalMapWrap,
              {
                width: 360 * zoom,
                height: 360 * zoom,
              },
            ]}
          >
            <MapComponent width="100%" height="100%" />
          </View>
        </ScrollView>
      </View>
    </Modal>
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

function LocationCard({
  title,
  location,
}: {
  title: string;
  location: RoomLocation;
}) {
  return (
    <View style={styles.locationCard}>
      <Text style={styles.locationTitle}>{title}</Text>

      <Text style={styles.locationCode}>{location.rawCode}</Text>

      <Text style={styles.locationMeta}>
        {location.campusName} · Building {location.building || "-"} · Floor{" "}
        {location.floor ?? "-"}
      </Text>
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
    padding: 18,
    marginTop: 16,
  },

  summaryLabel: {
    color: "#CBD5E1",
    fontWeight: "800",
  },

  summaryTime: {
    color: "#FFFFFF",
    fontSize: 36,
    fontWeight: "900",
  },

  summaryMeta: {
    color: "#CBD5E1",
    fontWeight: "700",
    marginTop: 6,
  },

  googleStepBody: {
    padding: 22,
    alignItems: "center",
    backgroundColor: "#EFF6FF",
  },

  googleIconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  googleStepTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.text,
    textAlign: "center",
  },

  googleStepText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 8,
  },

  openButton: {
    marginTop: 16,
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: 18,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  openButtonText: {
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
    height: 300,
    backgroundColor: "#F8FAFC",
    position: "relative",
  },

  mapImage: {
    width: "100%",
    height: "100%",
  },

  overviewMarker: {
    position: "absolute",
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },

  startOverviewMarker: {
    left: "28%",
    top: "55%",
    backgroundColor: "#EF4444",
  },

  goalOverviewMarker: {
    right: "28%",
    top: "35%",
    backgroundColor: colors.blue,
  },

  overviewMarkerText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },

  overviewRoute: {
    position: "absolute",
    left: "34%",
    right: "34%",
    top: "50%",
    borderTopWidth: 3,
    borderStyle: "dashed",
    borderColor: colors.blue,
  },

  pin: {
    position: "absolute",
    width: 30,
    height: 30,
    marginLeft: -15,
    marginTop: -15,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  startPin: {
    backgroundColor: "#EF4444",
  },

  goalPin: {
    backgroundColor: colors.blue,
  },

  pinText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
  },

  pinLabel: {
    position: "absolute",
    backgroundColor: "#FFFFFF",
    borderRadius: radius.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  pinLabelText: {
    color: colors.text,
    fontSize: 10,
    fontWeight: "900",
  },

  dashedRoute: {
    position: "absolute",
    left: "28%",
    top: "50%",
    width: "45%",
    borderTopWidth: 3,
    borderStyle: "dashed",
    borderColor: colors.blue,
  },

  emptyCard: {
    height: 260,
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
  },

  stepText: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    padding: 16,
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

  locationTitle: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
  },

  locationCode: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
    marginTop: 8,
  },

  locationMeta: {
    color: colors.muted,
    marginTop: 4,
    fontWeight: "700",
  },

  modalScreen: {
    flex: 1,
    backgroundColor: "#020617",
  },

  modalHeader: {
    paddingTop: 60,
    paddingHorizontal: 18,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  modalTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
  },

  zoomControls: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 18,
    marginBottom: 10,
  },

  zoomButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  zoomText: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "900",
  },

  modalScrollContent: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },

  modalMapWrap: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
  },
  googleMapBox: {
    height: 360,
    backgroundColor: "#FFFFFF",
  },
});