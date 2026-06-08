import { SvgProps } from "react-native-svg";
import { RoomLocation } from "../types/campus";

import AR0 from "../assets/maps/AR_0.svg";
import AR1 from "../assets/maps/AR_1.svg";
import AR2 from "../assets/maps/AR_2.svg";
import AR3 from "../assets/maps/AR_3.svg";
import ARJ1 from "../assets/maps/AR_J_1.svg";
import ARJ2 from "../assets/maps/AR_J_2.svg";
import ARRempart0 from "../assets/maps/AR_REMPART_0.svg";
import ARRempart1 from "../assets/maps/AR_REMPART_1.svg";

import PC0 from "../assets/maps/PC_0.svg";
import PC1 from "../assets/maps/PC_1.svg";
import PC2 from "../assets/maps/PC_2.svg";
import PC3 from "../assets/maps/PC_3.svg";

import MB0 from "../assets/maps/MB_0.svg";
import MB2 from "../assets/maps/MB_2.svg";
import MB4 from "../assets/maps/MB_4.svg";
import MC2 from "../assets/maps/MC_2.svg";

import ME_1_NEG from "../assets/maps/ME_-1.svg";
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

export type SvgMapComponent = React.FC<SvgProps>;

const maps: Record<string, SvgMapComponent> = {
    AR_0: AR0,
    AR_1: AR1,
    AR_2: AR2,
    AR_3: AR3,

    J_0: ARJ1,
    J_1: ARJ1,
    J_2: ARJ2,

    REMPART_0: ARRempart0,
    REMPART_1: ARRempart1,

    PC_0: PC0,
    PC_1: PC1,
    PC_2: PC2,
    PC_3: PC3,

    MB_0: MB0,
    MB_2: MB2,
    MB_4: MB4,

    MC_2: MC2,

    "ME_-1": ME_1_NEG,
    ME_0: ME0,
    ME_1: ME1,
    ME_2: ME2,
    ME_3: ME3,
    ME_4: ME4,

    MF_0: MF0,
    MF_1: MF1,
    MF_2: MF2,
    MF_3: MF3,
    MF_4: MF4,

    MH_0: MH0,
    MH_2: MH2,

    MS_0: MS0,
    MS_1: MS1,
    MS_2: MS2,
};

const campusMaps: Record<string, any> = {
    M: require("../assets/maps/manufacture-map.png"),
    AR: require("../assets/maps/arsenal-map.png"),
    AF: require("../assets/maps/anciennes-facultes-map.png"),
};

export function getCampusOverviewMap(location?: RoomLocation | null) {
    const campus = location?.campusCode?.toUpperCase();

    if (campus === "AR") return campusMaps.AR;
    if (campus === "AF") return campusMaps.AF;

    return campusMaps.M;
}

function roomNumber(location?: RoomLocation | null): number | null {
    const source =
        location?.roomNumber !== null && location?.roomNumber !== undefined
            ? String(location.roomNumber)
            : location?.rawCode || "";

    const digits = source.match(/\d+/)?.[0];
    if (!digits) return null;

    const parsed = Number(digits);
    return Number.isNaN(parsed) ? null : parsed;
}

export function getFloorMapFromLocation(
    location?: RoomLocation | null
): SvgMapComponent | null {
    if (!location?.recognized || location.floor == null) return null;

    const campus = location.campusCode?.toUpperCase();
    const building = location.building?.toUpperCase() || "";
    const floor = location.floor;

    if (campus === "M") {
        const manufactureKey = building.startsWith("M")
            ? `${building}_${floor}`
            : `M${building}_${floor}`;

        return maps[manufactureKey] || null;
    }

    if (campus === "AF") {
        return maps[`PC_${floor}`] || null;
    }

    if (campus === "AR") {
        if (building === "J") return maps[`J_${floor}`] || null;

        if (building.includes("REMPART")) {
            return maps[`REMPART_${floor}`] || null;
        }

        return maps[`AR_${floor}`] || null;
    }

    return null;
}

export function getRoomMarker(location?: RoomLocation | null) {
    const n = roomNumber(location);
    if (!location?.recognized || n === null || location.floor == null) return null;

    const campus = location.campusCode?.toUpperCase();
    const building = location.building?.toUpperCase() || "";
    const floor = location.floor;

    // AR002, AR2, AR012, AR12 all normalize to 2 / 12.
    if (campus === "AR" && building !== "J" && !building.includes("REMPART")) {
        return approximateMarker(n);
    }

    if (campus === "M" && building === "ME" && floor === 2) {
        const markers: Record<number, { x: number; y: number }> = {
            201: { x: 18, y: 56 },
            202: { x: 27, y: 43 },
            203: { x: 36, y: 56 },
            204: { x: 45, y: 43 },
            205: { x: 52, y: 56 },
            206: { x: 59, y: 43 },
            207: { x: 66, y: 56 },
            208: { x: 76, y: 43 },
            209: { x: 76, y: 56 },
            211: { x: 86, y: 56 },
        };

        return markers[n] || approximateMarker(n);
    }

    return approximateMarker(n);
}

function approximateMarker(room: number) {
    const lastTwo = room % 100;
    const column = Math.min(Math.max(lastTwo / 100, 0.12), 0.88);

    return {
        x: Math.round(column * 100),
        y: room % 2 === 0 ? 42 : 58,
    };
}

export function isSameCampus(
    from?: RoomLocation | null,
    to?: RoomLocation | null
) {
    return (
        !!from &&
        !!to &&
        from.campusCode?.toUpperCase() === to.campusCode?.toUpperCase()
    );
}

export function isSameBuilding(
    from?: RoomLocation | null,
    to?: RoomLocation | null
) {
    return (
        !!from &&
        !!to &&
        from.campusCode?.toUpperCase() === to.campusCode?.toUpperCase() &&
        (from.building || "").toUpperCase() === (to.building || "").toUpperCase()
    );
}