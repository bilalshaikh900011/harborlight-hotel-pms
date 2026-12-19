import { createFileRoute } from "@tanstack/react-router";
import { Activity, BedDouble, BookOpenCheck, CalendarCheck, ClipboardList, DoorOpen, FileText, LogIn, LogOut, MessageSquare, Settings, Users } from "lucide-react";
import { createPageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => createPageHead("Front Office", "Front Office application functions."),
  component: FrontOfficeHome,
});

const functions = [
  { title: "Express Check-in", icon: LogIn },
  { title: "Reservation Check-in", icon: CalendarCheck },
  { title: "Walk-ins", icon: DoorOpen },
  { title: "Special Rooms Checkin", icon: BedDouble },
  { title: "Room Floor Plan Display", icon: Activity },
  { title: "Guest Management", icon: Users },
  { title: "Guest Services", icon: BookOpenCheck },
  { title: "Guest Photo (In-House)", icon: Users },
  { title: "Guest Photo Reg. Card", icon: FileText },
  { title: "Guest Reg Card (Crystal)", icon: FileText },
  { title: "Invoice by Arrival", icon: ClipboardList },
  { title: "Mask Guests", icon: Users },
  { title: "Turn Away / Walkout Guest", icon: LogOut },
  { title: "Room Instructions", icon: MessageSquare },
  { title: "Change Rate", icon: Settings },
];

function FrontOfficeHome() {
  return (
    <section className="min-h-full bg-[#f7f6f2] p-2 sm:p-3">
      <div className="mb-2 flex min-h-8 items-center justify-between border border-[#c9bba6] bg-[#eee8dc] px-3 shadow-[inset_0_1px_0_white]">
        <h1 className="text-[12px] font-bold tracking-[0.07em] text-[#59452e]">FRONT OFFICE</h1>
        <span className="text-[10px] font-medium text-[#92724e]">FUNCTION MENU</span>
      </div>
      <div className="border border-[#d2c8b9] bg-white p-2 shadow-[inset_0_1px_0_white]">
        <div className="mb-2 flex items-center border-b border-[#e5ded3] px-1 pb-2">
          <span className="text-[11px] font-semibold text-[#5c5144]">Front Office Operations</span>
          <span className="ml-auto text-[10px] text-[#9b8b78]">Select a function</span>
        </div>
        <div className="grid grid-cols-1 gap-x-3 md:grid-cols-2 xl:grid-cols-3">
          {functions.map(({ title, icon: Icon }, index) => (
            <div key={title} className="group flex min-h-[48px] items-center gap-2 border-b border-[#e9e3d9] px-2 py-1.5 hover:bg-[#fff7ee]">
              <span className="flex size-8 shrink-0 items-center justify-center border border-[#dfcdb6] bg-[#f5eee3] text-[#b96527] group-hover:border-[#e7a16f] group-hover:bg-[#fff1e4]"><Icon className="size-4" /></span>
              <span className="min-w-0 flex-1 text-[11px] font-medium text-[#494034]">{title}</span>
              <span className="text-[9px] tabular-nums text-[#b0a18d]">{String(index + 1).padStart(2, "0")}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex min-h-7 items-center border border-[#d4c8b7] bg-[#f0ece5] px-3 text-[10px] text-[#786b5c]">
        GLOBAL PALACE HOTELS &amp; BANQUETS <span className="ml-auto">FRONT OFFICE MODULE</span>
      </div>
    </section>
  );
}
