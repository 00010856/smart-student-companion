import * as Location from "expo-location";
import { RoomLocation } from "../types/campus";

const TOULOUSE_CENTER = {
    lat: 43.6047,
    lng: 1.4442,
};

const CAMPUS_DESTINATIONS: Record<string, { query: string; lat: number; lng: number }> = {
    M: {
        query: "Manufacture des Tabacs, 21 Allée de Brienne, 31000 Toulouse",
        lat: 43.603,
        lng: 1.4296,
    },
    AR: {
        query: "Université Toulouse Capitole Arsenal, 2 Rue du Doyen Gabriel Marty, 31000 Toulouse",
        lat: 43.597,
        lng: 1.4438,
    },
    AF: {
        query: "Anciennes Facultés Université Toulouse Capitole, Rue des Puits Creusés, 31000 Toulouse",
        lat: 43.598,
        lng: 1.443,
    },
};

function getCampus(code?: string | null) {
    if (!code) return null;
    return CAMPUS_DESTINATIONS[code.toUpperCase()] || null;
}

function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
    const R = 6371;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLng = ((b.lng - a.lng) * Math.PI) / 180;

    const lat1 = (a.lat * Math.PI) / 180;
    const lat2 = (b.lat * Math.PI) / 180;

    const x =
        Math.sin(dLat / 2) ** 2 +
        Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

    return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

export async function buildGoogleMapsUrl(params: {
    fromLocation?: RoomLocation | null;
    toLocation?: RoomLocation | null;
    useCurrentLocation?: boolean;
}) {
    const { fromLocation, toLocation, useCurrentLocation } = params;

    const destinationCampus = getCampus(toLocation?.campusCode);
    if (!destinationCampus) return null;

    let origin = "";

    if (useCurrentLocation) {
        try{
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status === "granted") {
            const current = await Location.getCurrentPositionAsync({});

            const currentCoords = {
                lat: current.coords.latitude,
                lng: current.coords.longitude,
            };

            const isNearToulouse = distanceKm(currentCoords, TOULOUSE_CENTER) < 50;

            if (isNearToulouse) {
                origin = `${currentCoords.lat},${currentCoords.lng}`;
            }
        }
    }catch{}
    }

    if (!origin) {
        const originCampus = getCampus(fromLocation?.campusCode);
        if (originCampus) origin = originCampus.query;
    }

    const url =
        "https://maps.google.com/maps?output=embed&dirflg=w" +
        `&saddr=${encodeURIComponent(origin)}` +
        `&daddr=${encodeURIComponent(destinationCampus.query)}`;

    return url;
}