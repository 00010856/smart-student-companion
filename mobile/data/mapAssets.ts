export type ParsedRoom = {
    raw: string;
    building: string;
    floor: number;
};

export function parseRoom(room?: string | null): ParsedRoom | null {
    if (!room) return null;

    const value = room.toUpperCase().trim();

    const patterns = ["MF", "ME", "MS", "MB", "MC", "PC", "AR"];

    for (const prefix of patterns) {
        if (value.startsWith(prefix)) {
            const floor = parseInt(value.charAt(2), 10);
            if (Number.isNaN(floor)) return null;

            return {
                raw: value,
                building: prefix,
                floor,
            };
        }
    }

    if (/^J\d+/.test(value)) {
        const floor = parseInt(value.charAt(1), 10);
        if (Number.isNaN(floor)) return null;

        return {
            raw: value,
            building: "J",
            floor,
        };
    }

    if (value.includes("REMPART") || /^R\d+/.test(value)) {
        const match = value.match(/R(\d+)/);
        const floor =
            match && match[1].length >= 3 ? parseInt(match[1].charAt(0), 10) : 0;

        return {
            raw: value,
            building: "REMPART",
            floor: Number.isNaN(floor) ? 0 : floor,
        };
    }

    return null;
}

export function getCampusMap(campusName?: string | null, roomCode?: string | null) {
    const room = roomCode?.toUpperCase() || "";
    const name = campusName?.toLowerCase() || "";

    if (
        room.startsWith("PC") ||
        name.includes("ancienne") ||
        name.includes("facult") ||
        name.includes("puits")
    ) {
        return require("../assets/maps/anciennes-facultes-map.png");
    }

    if (
        room.startsWith("AR") ||
        room.startsWith("J") ||
        room.startsWith("R") ||
        room.includes("REMPART") ||
        name.includes("arsenal")
    ) {
        return require("../assets/maps/arsenal-map.png");
    }

    return require("../assets/maps/manufacture-map.png");
}

export function getFloorMap(
    building?: string | null,
    floor?: number | null,
    roomCode?: string | null
) {
    if (!building || floor === null || floor === undefined) return null;

    const normalized = building.toUpperCase();

    if (normalized === "AR") {
        return getArsenalMapForRoom(roomCode, floor);
    }

    const key = `${normalized}_${floor}`;

    const maps: Record<string, any> = {
        J_0: require("../assets/maps/AR_J_1.jpg"),
        J_1: require("../assets/maps/AR_J_1.jpg"),
        J_2: require("../assets/maps/AR_J_2.jpg"),

        REMPART_0: require("../assets/maps/AR_Rempart_0.jpg"),
        REMPART_1: require("../assets/maps/AR_Rempart_1.jpg"),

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

        PC_0: require("../assets/maps/PC_0.jpg"),
        PC_1: require("../assets/maps/PC_1.jpg"),
        PC_2: require("../assets/maps/PC_2.jpg"),
        PC_3: require("../assets/maps/PC_3.jpg"),
    };

    return maps[key] || null;
}

export function getFloorMapFromRoom(room?: string | null) {
    const parsed = parseRoom(room);
    if (!parsed) return null;

    return getFloorMap(parsed.building, parsed.floor, parsed.raw);
}

export function getArsenalMapForRoom(
    roomCode?: string | null,
    fallbackFloor?: number | null
) {
    const roomNumber = extractRoomNumber(roomCode);
    const floor =
        fallbackFloor !== null && fallbackFloor !== undefined
            ? fallbackFloor
            : roomNumber !== null
                ? Math.floor(roomNumber / 100)
                : 0;

    if (floor === 0) {
        if (roomNumber !== null && roomNumber >= 1 && roomNumber <= 29) {
            return require("../assets/maps/AR_0_1.jpg");
        }

        return require("../assets/maps/AR_0_2.jpg");
    }

    if (floor === 1) {
        if (roomNumber !== null && roomNumber <= 133) {
            return require("../assets/maps/AR_1_4.jpg");
        }

        if (roomNumber !== null && roomNumber <= 159) {
            return require("../assets/maps/AR_1_2.jpg");
        }

        if (roomNumber !== null && roomNumber <= 197) {
            return require("../assets/maps/AR_1_3.jpg");
        }

        return require("../assets/maps/AR_1_1.jpg");
    }

    if (floor === 2) {
        if (roomNumber !== null && roomNumber <= 205) {
            return require("../assets/maps/AR_2_2.jpeg");
        }

        return require("../assets/maps/AR_2_1.jpg");
    }

    if (floor === 3) {
        if (roomNumber !== null && roomNumber <= 326) {
            return require("../assets/maps/AR_3_1.jpg");
        }

        return require("../assets/maps/AR_3_2.jpg");
    }

    return require("../assets/maps/AR_3_2.jpg");
}

function extractRoomNumber(roomCode?: string | null): number | null {
    if (!roomCode) return null;

    const match = roomCode.toUpperCase().match(/\d+/);
    if (!match) return null;

    const value = parseInt(match[0], 10);
    return Number.isNaN(value) ? null : value;
}