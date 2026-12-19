import type { DemoGuest, DemoReservation, DemoRoom, DemoTask } from "./types";

// The demo business date follows Pakistan Standard Time (Asia/Karachi).
export const DEMO_BUSINESS_DATE = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date());

// Review builds always start clean. The room list is synthetic and editable;
// no real room-number/type mapping has been confirmed by hotel management.
const typeCycle: DemoRoom["type"][] = ["DLX", "STW", "DTQ", "STT"];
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
