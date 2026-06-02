export type RoomLocation = {
  rawCode: string;
  recognized: boolean;
  campusName: string;
  campusCode: string;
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