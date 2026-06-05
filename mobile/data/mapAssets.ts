import { RoomLocation } from "../types/campus";

const maps: Record<string, any> = {
  J_0: require("../assets/maps/AR_J_1.jpg"),
  J_1: require("../assets/maps/AR_J_1.jpg"),
  J_2: require("../assets/maps/AR_J_2.jpg"),

  REMPART_0: require("../assets/maps/AR_Rempart_0.jpg"),
  REMPART_1: require("../assets/maps/AR_Rempart_1.jpg"),

  AR_0_1: require("../assets/maps/AR_0_1.jpg"),
  AR_0_2: require("../assets/maps/AR_0_2.jpg"),
  AR_1_1: require("../assets/maps/AR_1_1.jpg"),
  AR_1_2: require("../assets/maps/AR_1_2.jpg"),
  AR_1_3: require("../assets/maps/AR_1_3.jpg"),
  AR_1_4: require("../assets/maps/AR_1_4.jpg"),
  AR_2_1: require("../assets/maps/AR_2_1.jpg"),
  AR_2_2: require("../assets/maps/AR_2_2.jpeg"),
  AR_3_1: require("../assets/maps/AR_3_1.jpg"),
  AR_3_2: require("../assets/maps/AR_3_2.jpg"),

  MB_0: require("../assets/maps/MB_0.jpg"),
  MB_2: require("../assets/maps/MB_2.jpg"),
  MB_4: require("../assets/maps/MB_4.jpg"),

  MC_2: require("../assets/maps/MC_2.jpeg"),

  "ME_-1": require("../assets/maps/ME_-1.jpg"),
  ME_0: require("../assets/maps/ME_0.jpg"),
  ME_1: require("../assets/maps/ME_1.jpg"),
  ME_2: require("../assets/maps/ME_2.jpg"),
  ME_3: require("../assets/maps/ME_3.jpg"),
  ME_4: require("../assets/maps/ME_4.jpg"),

  MF_0: require("../assets/maps/MF_0.jpg"),
  MF_1: require("../assets/maps/MF_1.jpg"),
  MF_2: require("../assets/maps/MF_2.jpg"),
  MF_3: require("../assets/maps/MF_3.jpg"),
  MF_4: require("../assets/maps/MF_4.jpg"),

  MS_0: require("../assets/maps/MS_0.jpeg"),
  MS_1: require("../assets/maps/MS_1.jpg"),
  MS_2: require("../assets/maps/MS_2.jpg"),

  MH_1: require("../assets/maps/MH_1.jpeg"),
  MH_2: require("../assets/maps/MH_2.jpeg"),

  PC_0: require("../assets/maps/PC_0.jpg"),
  PC_1: require("../assets/maps/PC_1.jpg"),
  PC_2: require("../assets/maps/PC_2.jpg"),
  PC_3: require("../assets/maps/PC_3.jpg"),
};

export function getCampusMap(location?: RoomLocation | null) {
  if (location?.campusCode === "AF") {
    return require("../assets/maps/anciennes-facultes-map.png");
  }

  if (location?.campusCode === "AR") {
    return require("../assets/maps/arsenal-map.png");
  }

  return require("../assets/maps/manufacture-map.png");
}

function getArsenalMapFromLocation(location: RoomLocation) {
  const n = Number(location.roomNumber ?? 0);

  if (location.floor === 0) return n <= 31 ? maps.AR_0_1 : maps.AR_0_2;

  if (location.floor === 1) {
    if (n <= 149) return maps.AR_1_1;
    if (n <= 159) return maps.AR_1_2;
    if (n <= 197) return maps.AR_1_3;
    return maps.AR_1_4;
  }

  if (location.floor === 2) return n <= 232 ? maps.AR_2_1 : maps.AR_2_2;

  if (location.floor === 3) return n <= 340 ? maps.AR_3_1 : maps.AR_3_2;

  return null;
}

export function getFloorMapFromLocation(location?: RoomLocation | null) {
  if (!location?.recognized || !location.building || location.floor == null) {
    return null;
  }

  if (location.campusCode === "M") {
    return maps[`M${location.building}_${location.floor}`] || null;
  }

  if (location.campusCode === "AF") {
    return maps[`PC_${location.floor}`] || null;
  }

  if (location.campusCode === "AR") {
    if (location.building === "J") return maps[`J_${location.floor}`] || null;

    if (location.building.toLowerCase().includes("rempart")) {
      return maps[`REMPART_${location.floor}`] || null;
    }

    return getArsenalMapFromLocation(location);
  }

  return null;
}

export function isSameCampus(
  from?: RoomLocation | null,
  to?: RoomLocation | null
) {
  return !!from && !!to && from.campusCode === to.campusCode;
}

export function isSameBuilding(
  from?: RoomLocation | null,
  to?: RoomLocation | null
) {
  return (
    !!from &&
    !!to &&
    from.campusCode === to.campusCode &&
    from.building === to.building
  );
}