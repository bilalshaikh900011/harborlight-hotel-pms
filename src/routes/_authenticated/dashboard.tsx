import { createFileRoute, useNavigate } from "@tanstack/react-router";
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
  const navigate = useNavigate();
  return (
    <section className="p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#d8d4cc] pb-2">
        <div>
          <h1 className="text-[15px] font-bold text-[#3d3933]">Front Office</h1>
          <p className="mt-0.5 text-[11px] text-[#80776b]">Front Office Functions</p>
        </div>
      </div>
      <div className="grid gap-x-5 gap-y-1 md:grid-cols-2">
        {functions.map(({ title, icon: Icon }) => <button type="button" key={title}
          onClick={() => {
            if (title === "Room Floor Plan Display") {
              void navigate({ to: "/front-office/room-chart" });
            } else if (["Express Check-in", "Reservation Check-in", "Walk-ins", "Special Rooms Checkin"].includes(title)) {
              void navigate({ to: "/front-office/registration/" });
            } else {
              window.alert(title + " is present in the Front Office function list. Its operational window is scheduled for a later build milestone.");
            }
          }}
          className="flex min-h-10 items-center gap-2 border-b border-[#e5e0d7] bg-transparent px-2 text-left hover:bg-[#fff8ee]">
          <Icon className="size-4 shrink-0 text-[#a85c22]" />
          <span className="min-w-0 flex-1 text-[11px] font-medium text-[#484139]">{title}</span>
        </button>)}
      </div>
    </section>
  );
}
