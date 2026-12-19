import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, ArrowRight, BedDouble, BookOpenCheck, CalendarCheck, ClipboardList, DoorOpen, FileText, LogIn, LogOut, MessageSquare, Settings, Users } from "lucide-react";
import { createPageHead } from "@/lib/page-head";
import { t } from "@/lib/messages";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => createPageHead("Front Office | Global Palace Hotels & Banquets", "IDS-style front office module home."),
  component: FrontOfficeHome,
});

const functions = [
  { title: "Express Check-in", group: "Guest Arrival", icon: LogIn, state: "planned" },
  { title: "Reservation Check-in", group: "Guest Arrival", icon: CalendarCheck, state: "planned" },
  { title: "Walk-ins", group: "Guest Arrival", icon: DoorOpen, state: "planned" },
  { title: "Special Rooms Check-in", group: "Guest Arrival", icon: BedDouble, state: "planned" },
  { title: "Room Floor Plan Display", group: "Room Operations", icon: Activity, state: "planned" },
  { title: "Guest Management", group: "Guest Services", icon: Users, state: "planned" },
  { title: "Guest Services", group: "Guest Services", icon: BookOpenCheck, state: "planned" },
  { title: "Guest Photo (In-House)", group: "Guest Services", icon: Users, state: "planned" },
  { title: "Guest Photo Reg. Card", group: "Guest Services", icon: FileText, state: "planned" },
  { title: "Guest Reg Card (Crystal)", group: "Guest Services", icon: FileText, state: "planned" },
  { title: "Invoice by Arrival", group: "Cashiering", icon: ClipboardList, state: "planned" },
  { title: "Mask Guests", group: "Guest Services", icon: Users, state: "planned" },
  { title: "Turn Away / Walkout Guest", group: "Guest Arrival", icon: LogOut, state: "planned" },
  { title: "Room Instructions", group: "Room Operations", icon: MessageSquare, state: "planned" },
  { title: "Change Rate", group: "Room Operations", icon: Settings, state: "planned" },
];

function FrontOfficeHome() {
  const groups = ["Guest Arrival", "Room Operations", "Guest Services", "Cashiering"];
  return (
    <section className="p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#d8d4cc] pb-2">
        <div>
          <h1 className="text-[15px] font-bold text-[#3d3933]">FRONT OFFICE</h1>
          <p className="mt-0.5 text-[11px] text-[#80776b]">Select an operation from the list below.</p>
        </div>
        <span className="border border-[#d6c6ad] bg-[#fffaf2] px-2 py-1 text-[10px] text-[#85623d]">TRAINING / REVIEW BUILD</span>
      </div>
      <div className="grid gap-4 2xl:grid-cols-2">
        {groups.map((group) => (
          <section key={group} className="border border-[#d6d2ca] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="border-b border-[#dedbd4] bg-[#f0eee9] px-3 py-2 text-[11px] font-bold text-[#655847]">{group.toUpperCase()}</div>
            <div className="grid gap-px bg-[#e8e4dc] sm:grid-cols-2">
              {functions.filter((item) => item.group === group).map((item) => {
                const Icon = item.icon;
                const target = item.title === "Reservation Check-in" ? "/front-office/reservations" : item.title === "Room Floor Plan Display" ? "/front-office/room-chart" : null;
                const content = (
                  <>
                    <Icon className="size-4 shrink-0 text-[#a85c22]" />
                    <span className="min-w-0 flex-1 text-left text-[11px] font-medium text-[#484139]">{item.title}</span>
                    <ArrowRight className="size-3 text-[#a89b89]" />
                  </>
                );
                return target ? (
                  <Link key={item.title} to={target} className="flex min-h-10 items-center gap-2 bg-white px-3 py-2 hover:bg-[#fff8ee]">{content}</Link>
                ) : (
                  <button key={item.title} onClick={() => window.alert(item.title + " is listed in the Front Office menu. Its full workflow will be implemented in a later milestone.")} className="flex min-h-10 items-center gap-2 bg-white px-3 py-2 text-left hover:bg-[#fff8ee]">{content}</button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <div className="mt-4 border border-[#d7d1c6] bg-[#f5f2ec] px-3 py-2 text-[10px] leading-5 text-[#766b5e]">
        <strong className="text-[#665641]">System note:</strong> This is the initial navigation and application-shell milestone. Menu entries are being connected one by one; an entry is not considered operational until its workflow is implemented and tested.
      </div>
    </section>
  );
}
