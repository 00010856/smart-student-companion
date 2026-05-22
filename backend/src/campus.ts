export function detectCampus(roomOrLocation = "") {
  const text = roomOrLocation.trim().toUpperCase();
  if (/\bAR\s?\d+/i.test(text) || text.includes("ARSENAL")) return "Arsenal";
  if (/\bAF\s?\d+/i.test(text) || text.includes("ANCIENNES") || text.includes("LAUTMANN")) return "Anciennes Facultés";
  if (/\bM[BCDEHIS]\s?\d+/i.test(text) || text.includes("MANUFACTURE")) return "Manufacture des Tabacs";
  if (text.includes("VALADE")) return "Arsenal";
  return "Unknown campus";
}

export function extractRoom(text = "") {
  const match = text.match(/\b(AR|AF|MB|MC|MD|ME|MH|MI|MS)\s?-?\s?(\d{2,3})\b/i);
  if (match) return `${match[1].toUpperCase()} ${match[2]}`;
  const amphi = text.match(/Amphi(?:th[ée]âtre)?\s+([A-Z]|Valade|Cujas|Dupeyroux)/i);
  if (amphi) return `Amphi ${amphi[1]}`;
  return text || "Unknown room";
}

export function getWalkingMinutes(fromCampus: string, toCampus: string) {
  if (!fromCampus || !toCampus || fromCampus === "Unknown campus" || toCampus === "Unknown campus") return null;
  if (fromCampus === toCampus) return 2;
  const key = `${fromCampus}->${toCampus}`;
  const times: Record<string, number> = {
    "Arsenal->Anciennes Facultés": 3,
    "Anciennes Facultés->Arsenal": 3,
    "Arsenal->Manufacture des Tabacs": 15,
    "Manufacture des Tabacs->Arsenal": 15,
    "Anciennes Facultés->Manufacture des Tabacs": 17,
    "Manufacture des Tabacs->Anciennes Facultés": 17
  };
  return times[key] ?? null;
}
