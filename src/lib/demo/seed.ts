import type { DemoGuest, DemoReservation, DemoRoom, DemoTask, ReservationStatus } from "./types";

export const DEMO_BUSINESS_DATE = "2026-12-18";

const typeBySuffix: Record<string, DemoRoom["type"]> = {
  "01": "DLX",
  "02": "STW",
  "03": "DTQ",
  "04": "STT",
  "05": "DLX",
  "06": "STW",
  "07": "DTQ",
  "08": "STT",
  "09": "DLX",
  "10": "STW",
};

const dirtyRooms = new Set(["103", "108", "203", "305", "306", "307", "308", "401", "402"]);
const unavailableRooms = new Map<string, DemoRoom["condition"]>([
  ["310", "out_of_order"],
  ["405", "out_of_service"],
]);

// Visual prototype only: this is deliberately not represented as the hotel's confirmed layout.
export const demoRooms: DemoRoom[] = [1, 2, 3, 4].flatMap((floor) =>
  Array.from({ length: 10 }, (_, index) => {
    const suffix = String(index + 1).padStart(2, "0");
    const number = `${floor}${suffix}`;
    const type = typeBySuffix[suffix] ?? "STW";
    const unavailable = unavailableRooms.get(number);
    return {
      id: `room-${number}`,
      number,
      floor,
      type,
      condition: unavailable ?? (dirtyRooms.has(number) ? "dirty" : "clean"),
    };
  }),
);

const firstNames = ["Avery", "Blair", "Casey", "Devon", "Emery", "Finley", "Gray", "Harper", "Indigo", "Jordan", "Kai", "Logan"];
const lastNames = ["Morgan", "Chen", "Reed", "Patel", "Brooks", "Silva", "Bennett", "Khan", "Parker", "Diaz", "Shah", "Evans"];

let sequence = 0;
export const demoGuests: DemoGuest[] = [];

type ReservationBlueprint = {
  roomNumber: string | null;
  status: ReservationStatus;
  arrival: string;
  departure: string;
  adults?: number;
  children?: number;
  rate?: number;
  source?: DemoReservation["source"];
};

function addReservation(blueprint: ReservationBlueprint): DemoReservation {
  sequence += 1;
  const current = sequence;
  const firstName = firstNames[(current - 1) % firstNames.length] ?? "Demo";
  const lastName = lastNames[Math.floor((current - 1) / firstNames.length) % lastNames.length] ?? "Guest";
  const guestId = `demo-guest-${String(current).padStart(3, "0")}`;
  demoGuests.push({
    id: guestId,
    name: `${firstName} ${lastName}`,
    segment: current % 5 === 0 ? "Corporate" : current % 7 === 0 ? "Group" : "Leisure",
    isDemo: true,
  });
  return {
    id: `demo-reservation-${String(current).padStart(3, "0")}`,
    confirmationCode: `DM-${String(260000 + current)}`,
    guestId,
    roomNumber: blueprint.roomNumber,
    status: blueprint.status,
    arrival: blueprint.arrival,
    departure: blueprint.departure,
    adults: blueprint.adults ?? 2,
    children: blueprint.children ?? 0,
    nightlyRateMinor: (blueprint.rate ?? 175) * 100,
    source: blueprint.source ?? (current % 4 === 0 ? "Corporate" : current % 3 === 0 ? "Demo OTA" : "Direct"),
    isDemo: true,
  };
}

const inHouse: ReservationBlueprint[] = [
  { roomNumber: "101", status: "checked_in", arrival: "2026-12-16", departure: "2026-12-20", rate: 210 },
  { roomNumber: "102", status: "checked_in", arrival: "2026-12-18", departure: "2026-12-20", rate: 155 },
  { roomNumber: "103", status: "checked_in", arrival: "2026-12-17", departure: "2026-12-18", rate: 185 },
  { roomNumber: "104", status: "checked_in", arrival: "2026-12-15", departure: "2026-12-19", adults: 3, rate: 165 },
  { roomNumber: "105", status: "checked_in", arrival: "2026-12-16", departure: "2026-12-18", rate: 220 },
  { roomNumber: "106", status: "checked_in", arrival: "2026-12-18", departure: "2026-12-21", rate: 150 },
  { roomNumber: "107", status: "checked_in", arrival: "2026-12-17", departure: "2026-12-19", rate: 190 },
  { roomNumber: "108", status: "checked_in", arrival: "2026-12-14", departure: "2026-12-18", adults: 3, children: 1, rate: 170 },
  { roomNumber: "109", status: "checked_in", arrival: "2026-12-16", departure: "2026-12-20", rate: 205 },
  { roomNumber: "110", status: "checked_in", arrival: "2026-12-17", departure: "2026-12-18", rate: 145 },
  { roomNumber: "201", status: "checked_in", arrival: "2026-12-16", departure: "2026-12-19", rate: 195 },
  { roomNumber: "202", status: "checked_in", arrival: "2026-12-17", departure: "2026-12-20", adults: 3, rate: 175 },
  { roomNumber: "203", status: "checked_in", arrival: "2026-12-15", departure: "2026-12-18", rate: 215 },
  { roomNumber: "204", status: "checked_in", arrival: "2026-12-16", departure: "2026-12-21", rate: 160 },
  { roomNumber: "205", status: "checked_in", arrival: "2026-12-17", departure: "2026-12-19", rate: 200 },
  { roomNumber: "206", status: "checked_in", arrival: "2026-12-16", departure: "2026-12-20", adults: 2, children: 1, rate: 180 },
  { roomNumber: "207", status: "checked_in", arrival: "2026-12-17", departure: "2026-12-22", rate: 225 },
  { roomNumber: "208", status: "checked_in", arrival: "2026-12-15", departure: "2026-12-19", rate: 155 },
];

const expectedArrivals: ReservationBlueprint[] = [
  { roomNumber: "209", status: "confirmed", arrival: "2026-12-18", departure: "2026-12-20", rate: 215 },
  { roomNumber: "210", status: "confirmed", arrival: "2026-12-18", departure: "2026-12-19", rate: 160 },
  { roomNumber: "301", status: "confirmed", arrival: "2026-12-18", departure: "2026-12-21", rate: 225 },
  { roomNumber: "302", status: "confirmed", arrival: "2026-12-18", departure: "2026-12-20", rate: 165 },
  { roomNumber: "303", status: "confirmed", arrival: "2026-12-18", departure: "2026-12-22", rate: 205 },
  { roomNumber: null, status: "tentative", arrival: "2026-12-18", departure: "2026-12-20", adults: 3, rate: 185 },
];

const checkedOut: ReservationBlueprint[] = [
  { roomNumber: "305", status: "checked_out", arrival: "2026-12-15", departure: "2026-12-18", rate: 205 },
  { roomNumber: "306", status: "checked_out", arrival: "2026-12-16", departure: "2026-12-18", rate: 155 },
  { roomNumber: "307", status: "checked_out", arrival: "2026-12-14", departure: "2026-12-18", rate: 195 },
  { roomNumber: "308", status: "checked_out", arrival: "2026-12-10", departure: "2026-12-13", rate: 170 },
  { roomNumber: "309", status: "checked_out", arrival: "2026-12-11", departure: "2026-12-14", rate: 215 },
  { roomNumber: "401", status: "checked_out", arrival: "2026-12-12", departure: "2026-12-15", rate: 160 },
  { roomNumber: "402", status: "checked_out", arrival: "2026-12-09", departure: "2026-12-12", rate: 165 },
  { roomNumber: "403", status: "checked_out", arrival: "2026-12-13", departure: "2026-12-16", rate: 200 },
  { roomNumber: "404", status: "checked_out", arrival: "2026-12-08", departure: "2026-12-11", rate: 175 },
  { roomNumber: "406", status: "checked_out", arrival: "2026-12-12", departure: "2026-12-17", rate: 155 },
];

const future: ReservationBlueprint[] = [
  { roomNumber: "209", status: "confirmed", arrival: "2026-12-21", departure: "2026-12-23", rate: 220 },
  { roomNumber: "210", status: "confirmed", arrival: "2026-12-20", departure: "2026-12-22", rate: 165 },
  { roomNumber: "301", status: "confirmed", arrival: "2026-12-21", departure: "2026-12-24", rate: 230 },
  { roomNumber: null, status: "confirmed", arrival: "2026-12-19", departure: "2026-12-21", rate: 190 },
  { roomNumber: null, status: "tentative", arrival: "2026-12-22", departure: "2026-12-24", rate: 180 },
  { roomNumber: null, status: "confirmed", arrival: "2026-12-23", departure: "2026-12-27", adults: 3, rate: 175 },
];

const inactive: ReservationBlueprint[] = [
  { roomNumber: null, status: "cancelled", arrival: "2026-12-18", departure: "2026-12-20", rate: 180 },
  { roomNumber: null, status: "no_show", arrival: "2026-12-17", departure: "2026-12-19", rate: 180 },
];

export const demoReservations: DemoReservation[] = [
  ...inHouse.map(addReservation),
  ...expectedArrivals.map(addReservation),
  ...checkedOut.map(addReservation),
  ...future.map(addReservation),
  ...inactive.map(addReservation),
];

export const demoTasks: DemoTask[] = [
  { id: "task-001", roomNumber: "103", title: "Departure service", priority: "high", status: "pending", dueTime: "10:30", isDemo: true },
  { id: "task-002", roomNumber: "105", title: "Departure inspection", priority: "normal", status: "in_progress", dueTime: "11:00", isDemo: true },
  { id: "task-003", roomNumber: "108", title: "Priority room cleaning", priority: "urgent", status: "pending", dueTime: "11:15", isDemo: true },
  { id: "task-004", roomNumber: "203", title: "Departure service", priority: "high", status: "pending", dueTime: "11:30", isDemo: true },
  { id: "task-005", roomNumber: "209", title: "Arrival readiness check", priority: "high", status: "in_progress", dueTime: "13:00", isDemo: true },
  { id: "task-006", roomNumber: "301", title: "Arrival readiness check", priority: "normal", status: "pending", dueTime: "13:30", isDemo: true },
  { id: "task-007", roomNumber: "305", title: "Post-checkout cleaning", priority: "normal", status: "pending", dueTime: "14:00", isDemo: true },
];
