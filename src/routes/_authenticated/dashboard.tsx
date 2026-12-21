import { createFileRoute } from "@tanstack/react-router";
import { createPageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => createPageHead("Front Office", "Front Office application functions."),
  component: FrontOfficeHome,
});

// Keep this launcher faithful to the classic IDS Front Office home screen.
// Module actions will be connected to their real workflows in the next phase.
const functions = [
  "Room Booking",
  "Amend Booking",
  "Cancel Booking",
  "Room Type Booking",
  "Room Rack Console",
  "Reserved Guest Messages",
  "Assign Guest Rooms",
  "Retentions-Cancel/No Show",
  "Close Room Inventory",
];

function FrontOfficeHome() {
  return (
    <section className="min-h-full bg-white">
      <div className="min-h-[calc(100vh-162px)] px-5 pt-3">
        <div className="mx-auto w-full max-w-[470px]">
          <div className="space-y-0">
            {functions.map((label) => (
              <div
                key={label}
                className="flex min-h-[29px] items-center border-b border-transparent px-1 text-[14px] font-normal leading-[1.25] text-[#303030] hover:bg-[#fff6e8]"
              >
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
