import { ImageSourcePropType } from "react-native";
import { RoomLocation } from "../types/campus";

import AR0 from "../assets/maps/AR_0.svg";
import AR1 from "../assets/maps/AR_1.svg";
import AR2 from "../assets/maps/AR_2.svg";
import AR3 from "../assets/maps/AR_3.svg";
import ARJ1 from "../assets/maps/AR_J_1.svg";
import ARJ2 from "../assets/maps/AR_J_2.svg";
import Rempart0 from "../assets/maps/AR_REMPART_0.svg";
import Rempart1 from "../assets/maps/AR_REMPART_1.svg";

import MB0 from "../assets/maps/MB_0.svg";
import MB2 from "../assets/maps/MB_2.svg";
import MB4 from "../assets/maps/MB_4.svg";

import MC2 from "../assets/maps/MC_2.svg";

import ME_M1 from "../assets/maps/ME_-1.svg";
import ME0 from "../assets/maps/ME_0.svg";
import ME1 from "../assets/maps/ME_1.svg";
import ME2 from "../assets/maps/ME_2.svg";
import ME3 from "../assets/maps/ME_3.svg";
import ME4 from "../assets/maps/ME_4.svg";

import MF0 from "../assets/maps/MF_0.svg";
import MF1 from "../assets/maps/MF_1.svg";
import MF2 from "../assets/maps/MF_2.svg";
import MF3 from "../assets/maps/MF_3.svg";
import MF4 from "../assets/maps/MF_4.svg";

import MH0 from "../assets/maps/MH_0.svg";
import MH2 from "../assets/maps/MH_2.svg";

import MS0 from "../assets/maps/MS_0.svg";
import MS1 from "../assets/maps/MS_1.svg";
import MS2 from "../assets/maps/MS_2.svg";

import PC0 from "../assets/maps/PC_0.svg";
import PC1 from "../assets/maps/PC_1.svg";
import PC2 from "../assets/maps/PC_2.svg";
import PC3 from "../assets/maps/PC_3.svg";

export type MarkerPoint = {
  x: number;
  y: number;
};

export type SvgMapComponent = React.FC<any>;

export type MapAsset = {
  component: SvgMapComponent;
  aspectRatio: number;
};

const floorMaps: Record<string, MapAsset> = {
  AR_0: { component: AR0, aspectRatio: 2048 / 672 },
  AR_1: { component: AR1, aspectRatio: 2048 / 672 },
  AR_2: { component: AR2, aspectRatio: 2048 / 672 },
  AR_3: { component: AR3, aspectRatio: 2048 / 672 },

  J_0: { component: ARJ1, aspectRatio: 1536 / 864 },
  J_1: { component: ARJ1, aspectRatio: 1536 / 864 },
  J_2: { component: ARJ2, aspectRatio: 1536 / 864 },

  REMPART_0: { component: Rempart0, aspectRatio: 1536 / 768 },
  REMPART_1: { component: Rempart1, aspectRatio: 1536 / 768 },

  MB_0: { component: MB0, aspectRatio: 1536 / 768 },
  MB_2: { component: MB2, aspectRatio: 1536 / 768 },
  MB_4: { component: MB4, aspectRatio: 1536 / 768 },

  MC_2: { component: MC2, aspectRatio: 1536 / 768 },

  "ME_-1": { component: ME_M1, aspectRatio: 1536 / 768 },
  ME_0: { component: ME0, aspectRatio: 1536 / 768 },
  ME_1: { component: ME1, aspectRatio: 1536 / 768 },
  ME_2: { component: ME2, aspectRatio: 1536 / 768 },
  ME_3: { component: ME3, aspectRatio: 1536 / 768 },
  ME_4: { component: ME4, aspectRatio: 1536 / 768 },

  MF_0: { component: MF0, aspectRatio: 1536 / 768 },
  MF_1: { component: MF1, aspectRatio: 1536 / 768 },
  MF_2: { component: MF2, aspectRatio: 1536 / 768 },
  MF_3: { component: MF3, aspectRatio: 1536 / 768 },
  MF_4: { component: MF4, aspectRatio: 1536 / 768 },

  MH_0: { component: MH0, aspectRatio: 1536 / 768 },
  MH_2: { component: MH2, aspectRatio: 1536 / 768 },

  MS_0: { component: MS0, aspectRatio: 1536 / 768 },
  MS_1: { component: MS1, aspectRatio: 1536 / 768 },
  MS_2: { component: MS2, aspectRatio: 1536 / 768 },

  PC_0: { component: PC0, aspectRatio: 1536 / 768 },
  PC_1: { component: PC1, aspectRatio: 1536 / 768 },
  PC_2: { component: PC2, aspectRatio: 1536 / 768 },
  PC_3: { component: PC3, aspectRatio: 1536 / 768 },
};

export function getCampusOverviewMap(
  location?: RoomLocation | null
): ImageSourcePropType {
  const campus = location?.campusCode?.toUpperCase();

  if (campus === "AR") {
    return require("../assets/maps/arsenal-map.png");
  }

  if (campus === "AF") {
    return require("../assets/maps/anciennes-facultes-map.png");
  }

  return require("../assets/maps/manufacture-map.png");
}

function getCampus(location?: RoomLocation | null) {
  return location?.campusCode?.toUpperCase() || "";
}

function getBuilding(location?: RoomLocation | null) {
  const campus = getCampus(location);
  const building = location?.building?.toUpperCase() || "";

  if (campus === "M") {
    return building.startsWith("M") ? building : `M${building}`;
  }

  if (campus === "AR") {
    if (building === "J") return "J";
    if (building.includes("REMPART")) return "REMPART";
    return "AR";
  }

  if (campus === "AF") {
    return "PC";
  }

  return building;
}

function getRoomCode(location?: RoomLocation | null) {
  return String(location?.rawCode || location?.code || "")
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace("AMPHIREMPART", "REMPART")
    .replace("AMPHI-REMPART", "REMPART");
}

function getRoomNumber(location?: RoomLocation | null) {
  const fromRoomNumber =
    location?.roomNumber !== null && location?.roomNumber !== undefined
      ? String(location.roomNumber)
      : "";

  const raw = fromRoomNumber || getRoomCode(location);
  const match = raw.match(/\d+/);
  if (!match) return null;

  const n = Number(match[0]);
  return Number.isNaN(n) ? null : n;
}

export function getFloorMapFromLocation(
  location?: RoomLocation | null
): MapAsset | null {
  if (!location?.recognized || location.floor == null) return null;

  const campus = getCampus(location);
  const building = getBuilding(location);
  const floor = location.floor;

  if (campus === "M") {
    return floorMaps[`${building}_${floor}`] || null;
  }

  if (campus === "AF") {
    return floorMaps[`PC_${floor}`] || null;
  }

  if (campus === "AR") {
    if (building === "J") return floorMaps[`J_${floor}`] || null;
    if (building === "REMPART") return floorMaps[`REMPART_${floor}`] || null;

    return floorMaps[`AR_${floor}`] || null;
  }

  return null;
}

const exactRoomMarkers: Record<string, MarkerPoint> = {
  ME202: { x: 31, y: 31 },
  ME204: { x: 48, y: 31 },
  ME206: { x: 58, y: 31 },
  ME208: { x: 79, y: 31 },
  ME203: { x: 26, y: 71 },
  ME205: { x: 42, y: 71 },
  ME207: { x: 54, y: 71 },
  ME209: { x: 68, y: 71 },
  ME211: { x: 83, y: 71 },

  MH201: { x: 30, y: 35 },
  MH202: { x: 31, y: 69 },
  MH203: { x: 62, y: 70 },
  MH204: { x: 78, y: 70 },
  MH205: { x: 71, y: 35 },

  MF005: { x: 46, y: 67 },
  MF105: { x: 45, y: 67 },
  MF201: { x: 88, y: 62 },
  MF202: { x: 82, y: 32 },
  MF203: { x: 78, y: 62 },
  MF204: { x: 74, y: 32 },

  AR002: { x: 92, y: 64 },
  AR012: { x: 63, y: 64 },
  AR101: { x: 8, y: 70 },
  AR103: { x: 11, y: 70 },
  AR163: { x: 56, y: 67 },
  AR165: { x: 60, y: 67 },
  AR203: { x: 86, y: 64 },
  AR204: { x: 78, y: 64 },
  AR205: { x: 84, y: 32 },
  AR206: { x: 74, y: 64 },

  J101: { x: 37, y: 20 },
  J102: { x: 55, y: 22 },
  J203: { x: 58, y: 22 },
  J204: { x: 72, y: 54 },

  PC201: { x: 82, y: 72 },
  PC203: { x: 68, y: 72 },
  PC204: { x: 48, y: 58 },
  PC205: { x: 39, y: 72 },
  PC207: { x: 27, y: 72 },
};

function normalizeArsenalCode(code: string) {
  const match = code.match(/^AR0*(\d+)$/);
  if (!match) return code;

  const num = Number(match[1]);

  if (num < 100) {
    return `AR${String(num).padStart(3, "0")}`;
  }

  return `AR${num}`;
}

export function getRoomMarker(location?: RoomLocation | null): MarkerPoint | null {
  if (!location?.recognized) return null;

  const rawCode = getRoomCode(location);
  const campus = getCampus(location);
  const roomNumber = getRoomNumber(location);

  const normalized =
    campus === "AR" && rawCode.startsWith("AR")
      ? normalizeArsenalCode(rawCode)
      : rawCode;

  if (exactRoomMarkers[normalized]) {
    return exactRoomMarkers[normalized];
  }

  if (roomNumber == null) return null;

  return fallbackMarker(roomNumber);
}

function fallbackMarker(roomNumber: number): MarkerPoint {
  const lastTwo = roomNumber % 100;
  return {
    x: Math.max(12, Math.min(88, 12 + lastTwo * 0.7)),
    y: roomNumber % 2 === 0 ? 36 : 68,
  };
}

export function isSameCampus(
  from?: RoomLocation | null,
  to?: RoomLocation | null
) {
  return !!from && !!to && getCampus(from) === getCampus(to);
}

export function isSameBuilding(
  from?: RoomLocation | null,
  to?: RoomLocation | null
) {
  return (
    !!from &&
    !!to &&
    getCampus(from) === getCampus(to) &&
    getBuilding(from) === getBuilding(to)
  );
}