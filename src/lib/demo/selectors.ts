import { addDays, eachDate } from "@/lib/format";
import { DEMO_BUSINESS_DATE, demoGuests, demoReservations, demoRooms, demoTasks } from "./seed";
import type {
  FolioPayment,
  ReservationStatus,
  ReservationView,
  RoomCharge,
  RoomStatus,
  RoomWithStatus,
} from "./types";

export const roomTypeLabels = {
  STT: "Triple · 3 single beds",
  DLX: "Deluxe King · 1 king bed",
  DTQ: "Twin Queen · 2 queen beds",
  STW: "Twin · 2 single beds",
  SUT: "Suite",
} as const;

const guestById = new Map(demoGuests.map((guest) => [guest.id, guest]));
const reservationByRoom = new Map(
  demoReservations.filter((reservation) => reservation.roomNumber).map((reservation) => [reservation.roomNumber, reservation]),
);

export function toReservationView(reservation: (typeof demoReservations)[number]): ReservationView {
  const guest = guestById.get(reservation.guestId);
  if (!guest) throw new Error(`Missing demo guest for ${reservation.id}`);
  return { ...reservation, guest };
}

export const reservationViews = demoReservations.map(toReservationView);

export const roomCharges: RoomCharge[] = demoReservations.flatMap((reservation) => {
  if (reservation.status !== "checked_in" && reservation.status !== "checked_out") return [];
  const chargeEnd = reservation.departure > DEMO_BUSINESS_DATE ? addDays(DEMO_BUSINESS_DATE, 1) : reservation.departure;
  if (reservation.arrival >= chargeEnd) return [];
  return eachDate(reservation.arrival, chargeEnd).map((businessDate) => ({
    id: `charge-${reservation.id}-${businessDate}`,
    reservationId: reservation.id,
    businessDate,
    amountMinor: reservation.nightlyRateMinor,
    isDemo: true as const,
  }));
});

export const folioPayments: FolioPayment[] = demoReservations.flatMap((reservation, index) => {
  if (reservation.status !== "checked_in" && reservation.status !== "checked_out") return [];
  const charges = roomCharges
    .filter((charge) => charge.reservationId === reservation.id)
    .reduce((sum, charge) => sum + charge.amountMinor, 0);
  const ratio = index % 3 === 0 ? 1 : index % 3 === 1 ? 0.5 : 0.25;
  return [{
    id: `payment-${reservation.id}`,
    reservationId: reservation.id,
    businessDate: reservation.arrival,
    amountMinor: Math.round(charges * ratio),
    isDemo: true as const,
  }];
});

export function getCurrentReservation(roomNumber: string): ReservationView | undefined {
  const reservation = reservationViews.find(
    (item) => item.roomNumber === roomNumber && item.status === "checked_in" && item.arrival <= DEMO_BUSINESS_DATE && item.departure > DEMO_BUSINESS_DATE,
  );
  return reservation;
}

export function getExpectedReservation(roomNumber: string): ReservationView | undefined {
  return reservationViews.find(
    (item) => item.roomNumber === roomNumber && (item.status === "confirmed" || item.status === "tentative") && item.arrival === DEMO_BUSINESS_DATE,
  );
}

export function getRoomStatus(roomNumber: string): RoomStatus {
  const room = demoRooms.find((item) => item.number === roomNumber);
  if (!room) throw new Error(`Unknown demo room ${roomNumber}`);
  if (room.condition === "out_of_order" || room.condition === "out_of_service") return room.condition;
  const current = getCurrentReservation(roomNumber);
  if (current) return room.condition === "dirty" ? "occupied_dirty" : "occupied_clean";
  return room.condition === "dirty" ? "vacant_dirty" : "vacant_clean";
}

export function getRoomsWithStatus(): RoomWithStatus[] {
  return demoRooms.map((room) => {
    const currentReservation = getCurrentReservation(room.number);
    const expectedReservation = getExpectedReservation(room.number);
    return {
      ...room,
      status: getRoomStatus(room.number),
      ...(currentReservation ? { currentReservation } : {}),
      ...(expectedReservation ? { expectedReservation } : {}),
    };
  });
}

export function getReservationSubset(kind: "in-house" | "due-in" | "due-out" | "on-books"): ReservationView[] {
  return reservationViews.filter((reservation) => {
    if (kind === "in-house") return reservation.status === "checked_in";
    if (kind === "due-in") return (reservation.status === "confirmed" || reservation.status === "tentative") && reservation.arrival === DEMO_BUSINESS_DATE;
    if (kind === "due-out") return reservation.status === "checked_in" && reservation.departure === DEMO_BUSINESS_DATE;
    return reservation.status === "confirmed" || reservation.status === "tentative";
  });
}

export function getDashboardMetrics() {
  const rooms = getRoomsWithStatus();
  const occupied = rooms.filter((room) => room.status.startsWith("occupied")).length;
  const vacant = rooms.filter((room) => room.status.startsWith("vacant")).length;
  const unavailable = rooms.filter((room) => room.status === "out_of_order" || room.status === "out_of_service").length;
  const inHouse = getReservationSubset("in-house");
  const dueIn = getReservationSubset("due-in");
  const dueOut = getReservationSubset("due-out");
  const arrivals = reservationViews.filter(
    (reservation) => reservation.arrival === DEMO_BUSINESS_DATE && ["confirmed", "tentative", "checked_in"].includes(reservation.status),
  );
  const departures = reservationViews.filter(
    (reservation) => reservation.departure === DEMO_BUSINESS_DATE && ["checked_in", "checked_out"].includes(reservation.status),
  );
  const onBooks = getReservationSubset("on-books");
  const roomRevenueMinor = roomCharges
    .filter((charge) => charge.businessDate === DEMO_BUSINESS_DATE)
    .reduce((sum, charge) => sum + charge.amountMinor, 0);
  return {
    totalRooms: rooms.length,
    occupied,
    vacant,
    unavailable,
    occupancyPercent: Math.round((occupied / rooms.length) * 100),
    arrivals: arrivals.length,
    departures: departures.length,
    inHouseGuests: inHouse.reduce((sum, reservation) => sum + reservation.adults + reservation.children, 0),
    inHouseRooms: inHouse.length,
    dueIn: dueIn.length,
    dueOut: dueOut.length,
    reservations: onBooks.length,
    pendingTasks: demoTasks.filter((task) => task.status === "pending" || task.status === "in_progress").length,
    roomRevenueMinor,
  };
}

export function getSevenDayTrend() {
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(DEMO_BUSINESS_DATE, index - 6);
    const occupied = demoReservations.filter(
      (reservation) =>
        (reservation.status === "checked_in" || reservation.status === "checked_out") &&
        reservation.arrival <= date &&
        reservation.departure > date,
    ).length;
    const revenueMinor = roomCharges
      .filter((charge) => charge.businessDate === date)
      .reduce((sum, charge) => sum + charge.amountMinor, 0);
    return { date, occupied, revenueMinor };
  });
}

export function getFolioSummary(reservationId: string) {
  const charges = roomCharges
    .filter((entry) => entry.reservationId === reservationId)
    .reduce((sum, entry) => sum + entry.amountMinor, 0);
  const payments = folioPayments
    .filter((entry) => entry.reservationId === reservationId)
    .reduce((sum, entry) => sum + entry.amountMinor, 0);
  return { charges, payments, balance: charges - payments };
}

export function getActiveReservationStatuses(): ReservationStatus[] {
  return ["tentative", "confirmed", "checked_in", "checked_out", "cancelled", "no_show"];
}

export const suiteConfiguration = {
  status: "pending_confirmation" as const,
  activeSellableInventory: false,
  possiblePairs: [["105", "106"], ["205", "206"]] as const,
};

export const demoDataSource = {
  rooms: demoRooms,
  reservations: demoReservations,
  guests: demoGuests,
  tasks: demoTasks,
  reservationByRoom,
};
