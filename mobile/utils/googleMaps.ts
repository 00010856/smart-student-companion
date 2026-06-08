import * as Linking from "expo-linking";
import * as Location from "expo-location";
import { RoomLocation } from "../types/campus";

const CAMPUS_COORDINATES: Record<
  string,
  { name: string; lat: number; lng: number }
> = {
  M: {
    name: "Manufacture des Tabacs",
    lat: 43.603,
    lng: 1.4296,
  },
  AR: {
    name: "Arsenal",
    lat: 43.597,
    lng: 1.4438,
  },
  AF: {
    name: "Anciennes Facultés",
    lat: 43.598,
    lng: 1.443,
  },
};

export async function openGoogleMapsRoute(params: {
  fromLocation?: RoomLocation | null;
  toLocation?: RoomLocation | null;
  useCurrentLocation?: boolean;
}) {
  const { fromLocation, toLocation, useCurrentLocation } = params;

  if (!toLocation?.campusCode) return;

  const destination = CAMPUS_COORDINATES[toLocation.campusCode];
  if (!destination) return;

  let origin = "";

  if (useCurrentLocation) {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status === "granted") {
      const current = await Location.getCurrentPositionAsync({});
      origin = `${current.coords.latitude},${current.coords.longitude}`;
    }
  }

  if (!origin && fromLocation?.campusCode) {
    const fromCampus = CAMPUS_COORDINATES[fromLocation.campusCode];
    if (fromCampus) {
      origin = `${fromCampus.lat},${fromCampus.lng}`;
    }
  }

  const destinationValue = `${destination.lat},${destination.lng}`;

  const url =
    `https://www.google.com/maps/dir/?api=1` +
    `&origin=${encodeURIComponent(origin)}` +
    `&destination=${encodeURIComponent(destinationValue)}` +
    `&travelmode=walking`;

  await Linking.openURL(url);
}