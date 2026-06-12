export type MarkerPoint = {
  x: number;
  y: number;
};

export const ROOM_MARKERS: Record<string, Record<string, MarkerPoint>> = {
  AR_0: {
    AR002: { x: 92, y: 66 },
    AR012: { x: 64, y: 66 },
  },

  AR_1: {
    AR101: { x: 7, y: 70 },
    AR103: { x: 10, y: 70 },
    AR163: { x: 56, y: 70 },
    AR165: { x: 60, y: 70 },
    AR167: { x: 64, y: 70 },
    AR169: { x: 68, y: 70 },
  },

  AR_2: {
    AR201: { x: 92, y: 32 },
    AR202: { x: 91, y: 66 },
    AR203: { x: 86, y: 32 },
    AR204: { x: 82, y: 66 },
    AR205: { x: 78, y: 32 },
    AR206: { x: 75, y: 66 },
  },

  ME_2: {
    ME202: { x: 31, y: 27 },
    ME204: { x: 48, y: 27 },
    ME206: { x: 58, y: 27 },
    ME208: { x: 80, y: 27 },
    ME203: { x: 27, y: 72 },
    ME205: { x: 42, y: 72 },
    ME207: { x: 54, y: 72 },
    ME209: { x: 69, y: 72 },
    ME211: { x: 83, y: 72 },
  },

  ME_4: {
    ME402: { x: 31, y: 27 },
    ME404: { x: 47, y: 27 },
    ME406: { x: 57, y: 27 },
    ME408: { x: 63, y: 27 },
    ME401: { x: 27, y: 72 },
    ME403: { x: 39, y: 72 },
    ME405: { x: 51, y: 72 },
    ME407: { x: 64, y: 72 },
    ME410: { x: 78, y: 55 },
  },

  MF_1: {
    MF101: { x: 88, y: 66 },
    MF103: { x: 65, y: 66 },
    MF105: { x: 45, y: 66 },
    MF107: { x: 22, y: 66 },
  },

  MH_2: {
    MH201: { x: 30, y: 34 },
    MH202: { x: 31, y: 70 },
    MH203: { x: 62, y: 70 },
    MH204: { x: 78, y: 70 },
    MH205: { x: 71, y: 34 },
  },

  MS_1: {
    MS101: { x: 91, y: 27 },
    MS102: { x: 91, y: 72 },
    MS103: { x: 83, y: 72 },
    MS104: { x: 77, y: 72 },
    MS105: { x: 71, y: 72 },
    MS106: { x: 65, y: 72 },
    MS107: { x: 59, y: 72 },
    MS108: { x: 53, y: 72 },
    MS109: { x: 47, y: 72 },
    MS110: { x: 41, y: 72 },
    MS111: { x: 35, y: 72 },
    MS112: { x: 29, y: 72 },
    MS113: { x: 23, y: 72 },
  },

  PC_2: {
    PC201: { x: 83, y: 72 },
    PC203: { x: 68, y: 72 },
    PC204: { x: 48, y: 58 },
    PC205: { x: 39, y: 72 },
    PC207: { x: 27, y: 72 },
  },
};

export function normalizeRoomCode(code?: string | null) {
  if (!code) return "";

  const clean = code.toUpperCase().replace(/\s+/g, "").trim();

  const arMatch = clean.match(/^AR0*(\d+)$/);
  if (arMatch) {
    const n = Number(arMatch[1]);
    return n < 100 ? `AR${String(n).padStart(3, "0")}` : `AR${n}`;
  }

  return clean;
}