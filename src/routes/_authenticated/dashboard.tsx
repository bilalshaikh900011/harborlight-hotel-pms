import { createFileRoute } from "@tanstack/react-router";
import { createPageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => createPageHead("Front Office", "Front Office application functions."),
  component: FrontOfficeHome,
});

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
      <div className="grid grid-cols-1 gap-0 md:grid-cols-2">
        <div className="min-h-[calc(100vh-210px)] border-r border-[#e8e1d7] px-4 py-3">
          <div className="space-y-0">
            {functions.map((label) => (
              <div key={label} className="flex min-h-[29px] items-center border-b border-transparent px-1 text-[14px] text-[#303030] hover:bg-[#fff6e8]">
                {label}
              </div>
            ))}
          </div>
        </div>
        <div className="hidden bg-white md:block" />
      </div>
    </section>
  );
}
