export type RoomTypeCode = "STT" | "DLX" | "DTQ" | "SUT" | "STW";
export type RoomCondition = "clean" | "dirty" | "out_of_order" | "out_of_service";
export type RoomStatus =
  | "occupied_clean"
  | "occupied_dirty"
  | "vacant_clean"
  | "vacant_dirty"
  | "out_of_order"
  | "out_of_service";
export type ReservationStatus =
  | "tentative"
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled"
  | "no_show";

export interface DemoRoom {
  id: string;
  number: string;
  floor: number;
  type: RoomTypeCode;
  condition: RoomCondition;
}

export interface DemoGuest {
  id: string;
  name: string;
  segment: "Leisure" | "Corporate" | "Group";
  isDemo: true;
}

export interface DemoReservation {
  id: string;
  confirmationCode: string;
  guestId: string;
  roomNumber: string | null;
  status: ReservationStatus;
  arrival: string;
  departure: string;
  adults: number;
  children: number;
  nightlyRateMinor: number;
  source: "Direct" | "Corporate" | "Demo OTA";
  isDemo: true;
}

export interface RoomCharge {
  id: string;
  reservationId: string;
  businessDate: string;
  amountMinor: number;
  isDemo: true;
}

export interface FolioPayment {
  id: string;
  reservationId: string;
  businessDate: string;
  amountMinor: number;
  isDemo: true;
}

export interface DemoTask {
  id: string;
  roomNumber: string;
  title: string;
  priority: "normal" | "high" | "urgent";
  status: "pending" | "in_progress";
  dueTime: string;
  isDemo: true;
}

export interface RoomWithStatus extends DemoRoom {
  status: RoomStatus;
  currentReservation?: DemoReservation;
  expectedReservation?: DemoReservation;
}

export interface ReservationView extends DemoReservation {
  guest: DemoGuest;
}
