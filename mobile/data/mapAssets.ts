import { ImageSourcePropType } from "react-native";
import { RoomLocation } from "../types/campus";
import { ROOM_MARKERS, normalizeRoomCode, MarkerPoint } from "./mapMarkers";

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

export type SvgMapComponent = React.FC<any>;

export type MapAsset = {
  key: string;
  component: SvgMapComponent;
  aspectRatio: number;
};

const floorMaps: Record<
  string,
  {
    component: SvgMapComponent;
    aspectRatio: number;
  }
> = {
  AR_0: { component: AR0, aspectRatio: 2048 / 672 },
  AR_1: { component: AR1, aspectRatio: 2048 / 672 },
  AR_2: { component: AR2, aspectRatio: 2048 / 672 },
  AR_3: { component: AR3, aspectRatio: 2048 / 672 },

  J_0: { component: ARJ1, aspectRatio: 1536 / 768 },
  J_1: { component: ARJ1, aspectRatio: 1536 / 768 },
  J_2: { component: ARJ2, aspectRatio: 1536 / 768 },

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
  const campus = getCampus(location);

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

export function getFloorMapFromLocation(
  location?: RoomLocation | null
): MapAsset | null {
  if (!location?.recognized || location.floor == null) return null;

  const campus = getCampus(location);
  const building = getBuilding(location);
  const floor = location.floor;

  let key: string | null = null;

  if (campus === "M") key = `${building}_${floor}`;
  if (campus === "AF") key = `PC_${floor}`;

  if (campus === "AR") {
    if (building === "J") key = `J_${floor}`;
    else if (building === "REMPART") key = `REMPART_${floor}`;
    else key = `AR_${floor}`;
  }

  if (!key || !floorMaps[key]) return null;

  return {
    key,
    component: floorMaps[key].component,
    aspectRatio: floorMaps[key].aspectRatio,
  };
}

export function getRoomMarker(
  location?: RoomLocation | null
): MarkerPoint | null {
  const map = getFloorMapFromLocation(location);
  if (!map) return null;

  const code = normalizeRoomCode(location?.rawCode || location?.code || "");
  const markers = ROOM_MARKERS[map.key];

  if (!markers) return null;

  return markers[code] || null;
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