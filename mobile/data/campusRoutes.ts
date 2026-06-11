import * as Location from "expo-location";
import { Linking } from "react-native";
import { RoomLocation } from "../types/campus";

export type MarkerPoint = {
  x: number;
  y: number;
};

export type CampusRouteMarkers = {
  start: MarkerPoint;
  goal: MarkerPoint;
};

export type CampusCode = "M" | "AR" | "AF";

const TOULOUSE_CENTER = {
  lat: 43.6047,
  lng: 1.4442,
};

const GPS_RADIUS_KM = 50;

const CAMPUS_COORDS: Record<CampusCode, { lat: number; lng: number }> = {
  M: { lat: 43.60828, lng: 1.43069 },
  AR: { lat: 43.60084, lng: 1.43842 },
  AF: { lat: 43.60024, lng: 1.43979 },
};

const CAMPUS_QUERY: Record<CampusCode, string> = {
  M: "Manufacture des Tabacs, 21 Allée de Brienne, 31000 Toulouse",
  AR: "Université Toulouse Capitole Arsenal, 2 Rue du Doyen Gabriel Marty, 31000 Toulouse",
  AF: "Anciennes Facultés Université Toulouse Capitole, Rue des Puits Creusés, 31000 Toulouse",
};

const MANUFACTURE_BUILDING_POINTS: Record<string, MarkerPoint> = {
  F: { x: 31, y: 37 },
  E: { x: 82, y: 37 },

  H: { x: 22, y: 58 },
  S: { x: 15, y: 68 },

  A: { x: 53, y: 36 },
  B: { x: 65, y: 57 },
  C: { x: 42, y: 57 },
  D: { x: 54, y: 70 },

  G: { x: 79, y: 70 },
  I: { x: 70, y: 56 },
  Q: { x: 91, y: 54 },

  MB: { x: 54, y: 70 },
  MC: { x: 42, y: 57 },
  ME: { x: 82, y: 37 },
  MF: { x: 31, y: 37 },
  MH: { x: 22, y: 58 },
  MS: { x: 15, y: 68 },
};

const ARSENAL_BUILDING_POINTS: Record<string, MarkerPoint> = {
  AR: { x: 52, y: 50 },
  J: { x: 82, y: 50 },
  REMPART: { x: 38, y: 50 },
};

const AF_BUILDING_POINTS: Record<string, MarkerPoint> = {
  PC: { x: 52, y: 48 },
};

function campusCode(location?: RoomLocation | null) {
  return location?.campusCode?.toUpperCase() || "";
}

function buildingCode(location?: RoomLocation | null) {
  const campus = campusCode(location);
  const raw = location?.building?.toUpperCase() || "";

  if (campus === "M") {
    if (raw.startsWith("M")) return raw.replace("M", "");
    return raw;
  }

  if (campus === "AR") {
    if (raw === "J") return "J";
    if (raw.includes("REMPART")) return "REMPART";
    return "AR";
  }

  if (campus === "AF") return "PC";

  return raw;
}

function getBuildingPoint(location?: RoomLocation | null): MarkerPoint | null {
  const campus = campusCode(location);
  const building = buildingCode(location);

  if (campus === "M") {
    return MANUFACTURE_BUILDING_POINTS[building] || null;
  }

  if (campus === "AR") {
    return ARSENAL_BUILDING_POINTS[building] || ARSENAL_BUILDING_POINTS.AR;
  }

  if (campus === "AF") {
    return AF_BUILDING_POINTS.PC;
  }

  return null;
}

export function getCampusRouteMarkers(
  from?: RoomLocation | null,
  to?: RoomLocation | null
): CampusRouteMarkers | null {
  const start = getBuildingPoint(from);
  const goal = getBuildingPoint(to);

  if (!start || !goal) return null;

  return { start, goal };
}

export function getCampusRouteDescription(
  from?: RoomLocation | null,
  to?: RoomLocation | null
) {
  if (!from || !to) return "Follow the campus route to reach the destination.";

  const fromBuilding = buildingCode(from) || "-";
  const toBuilding = buildingCode(to) || "-";

  if (campusCode(from) !== campusCode(to)) {
    return `${from.campusName} → ${to.campusName}. Use Google Maps first, then follow the floor map.`;
  }

  if (fromBuilding === toBuilding) {
    return `Both rooms are inside building ${toBuilding}.`;
  }

  return `Move from building ${fromBuilding} to building ${toBuilding} inside ${
    to.campusName || "campus"
  }.`;
}

export function isCrossCampus(
  from?: RoomLocation | null,
  to?: RoomLocation | null
) {
  if (!from || !to) return false;
  return campusCode(from) !== campusCode(to);
}

function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;

  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export async function buildGoogleMapsDirectionsUrl(params: {
  fromLocation?: RoomLocation | null;
  toLocation?: RoomLocation | null;
  useCurrentLocation?: boolean;
}) {
  const { fromLocation, toLocation, useCurrentLocation } = params;

  const toCampus = campusCode(toLocation) as CampusCode;
  const destinationCoords = CAMPUS_COORDS[toCampus];
  const destinationQuery = CAMPUS_QUERY[toCampus];

  if (!destinationCoords || !destinationQuery) return null;

  let origin = "";

  if (useCurrentLocation) {
    const permission = await Location.requestForegroundPermissionsAsync();

    if (permission.status === "granted") {
      const current = await Location.getCurrentPositionAsync({});

      const currentCoords = {
        lat: current.coords.latitude,
        lng: current.coords.longitude,
      };

      const isNearToulouse =
        distanceKm(currentCoords, TOULOUSE_CENTER) <= GPS_RADIUS_KM;

      if (isNearToulouse) {
        origin = `${currentCoords.lat},${currentCoords.lng}`;
      }
    }
  }

  if (!origin) {
    const fromCampus = campusCode(fromLocation) as CampusCode;
    const fromQuery = CAMPUS_QUERY[fromCampus];

    if (fromQuery) {
      origin = fromQuery;
    }
  }

  if (!origin) {
    origin = "Toulouse";
  }

  return (
    "https://www.google.com/maps/dir/?api=1" +
    `&origin=${encodeURIComponent(origin)}` +
    `&destination=${encodeURIComponent(destinationQuery)}` +
    "&travelmode=walking"
  );
}

export async function openGoogleMapsRoute(params: {
  fromLocation?: RoomLocation | null;
  toLocation?: RoomLocation | null;
  useCurrentLocation?: boolean;
}) {
  const url = await buildGoogleMapsDirectionsUrl(params);

  if (!url) return;

  await Linking.openURL(url);
}