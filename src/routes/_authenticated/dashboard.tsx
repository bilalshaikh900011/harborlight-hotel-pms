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
    <section className="min-h-full bg-[#fbfaf7] p-3 sm:p-4">
      <div className="mb-3 flex min-h-9 items-center justify-between border-b border-[#d2c7b6] bg-[#f0ece4] px-3">
        <h1 className="text-[12px] font-extrabold tracking-[0.08em] text-[#584832]">FRONT OFFICE</h1>
        <span className="text-[10px] text-[#8b7b66]">FUNCTIONS</span>
      </div>
      <div className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
        {functions.map(({ title, icon: Icon }, index) => (
          <div key={title} className="flex min-h-[37px] items-center gap-2 border-b border-[#e8e1d6] px-2 text-left">
            <span className="flex size-6 shrink-0 items-center justify-center border border-[#e2d3bf] bg-[#f7f0e5] text-[#a85c22]"><Icon className="size-3.5" /></span>
            <span className="min-w-0 flex-1 text-[11px] font-medium text-[#494034]">{title}</span>
            <span className="text-[9px] tabular-nums text-[#b0a18d]">{String(index + 1).padStart(2, "0")}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
