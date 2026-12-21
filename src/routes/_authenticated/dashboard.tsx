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
    <section className="h-full min-h-[calc(100vh-202px)] bg-[#fff]">
      <div className="px-[18px] pt-[10px]">
        <nav aria-label="Front Office operations" className="w-full">
          {functions.map((label) => (
            <div
              key={label}
              className="flex h-[29px] items-center border-b border-transparent px-[2px] text-[14px] font-normal leading-none text-[#343434] hover:border-[#eadfc9] hover:bg-[#fff8ec]"
            >
              {label}
            </div>
          ))}
        </nav>
      </div>
    </section>
  );
}
