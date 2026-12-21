import type { DemoGuest, DemoReservation, DemoRoom, DemoTask } from "./types";

// The demo business date follows Pakistan Standard Time (Asia/Karachi).
export const DEMO_BUSINESS_DATE = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date());

// Room numbers and the ten-room type pattern follow the supplied legacy IDS Room Status screenshot.
// Review builds start clean; guest/reservation records remain empty.
const typeCycle: DemoRoom["type"][] = ["STT", "DLX", "DTQ", "DLX", "SUT", "DLX", "DLX", "DTQ", "DLX", "STW"];
export const demoRooms: DemoRoom[] = [1, 2, 3, 4].flatMap((floor) =>
  Array.from({ length: 10 }, (_, index) => {
    const suffix = String(index + 1).padStart(2, "0");
    const number = `${floor}${suffix}`;
    return {
      id: `room-${number}`,
      number,
      floor,
      type: typeCycle[index % typeCycle.length] ?? "DLX",
      condition: "clean" as const,
    };
  }),
);

// Zero-data baseline for every fresh review build. Test data will be added
// only through later operational workflows and persist within that build.
export const demoGuests: DemoGuest[] = [];
export const demoReservations: DemoReservation[] = [];
export const demoTasks: DemoTask[] = [];
