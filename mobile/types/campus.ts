export type Campus = {
  name: string;
  code: string;
  latitude: number;
  longitude: number;
};

export type RoomLocation = {
  rawCode: string;
  recognized: boolean;
  campusName: string;
  campusCode: "M" | "AR" | "AF" | string;
  building: string | null;
  floor: number | null;
  roomNumber: number | null;
  note: string | null;
};

export type WalkEstimate = {
  from: RoomLocation;
  to: RoomLocation;
  totalMinutes: number | null;
  verticalMinutes: number;
  horizontalMinutes: number;
  level: string;
  note: string | null;
};