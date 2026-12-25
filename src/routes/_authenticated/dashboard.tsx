import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createPageHead } from "@/lib/page-head";
import {
  BadgeCheck, CalendarCheck, ClipboardList, ConciergeBell, CreditCard,
  FileBarChart, History, House, MessageSquare, Search, Settings,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => createPageHead("Front Office", "Front Office application functions."),
  component: FrontOfficeHome,
});

const sections = [
  { id: "registrations", label: "Registrations..", icon: BadgeCheck },
  { id: "reservations", label: "Reservations..", icon: CalendarCheck },
  { id: "cashiering", label: "Cashiering..", icon: CreditCard },
  { id: "day-end", label: "Day End process..", icon: ClipboardList },
  { id: "guest-history", label: "Guest History..", icon: History },
  { id: "housekeeping", label: "House Keeping..", icon: House },
  { id: "concierge", label: "Concierge..", icon: ConciergeBell },
  { id: "reports", label: "Reports..", icon: FileBarChart },
  { id: "lookups", label: "Lookups..", icon: Search },
  { id: "sms", label: "SMS Setup..", icon: MessageSquare },
  { id: "setup", label: "Setup..", icon: Settings },
] as const;

const actions: Record<string, string[]> = {
  registrations: ["Express Check-in", "Reservation Check-in", "Walk-ins", "Special Rooms Checkin", "Room Floor Plan Display", "Guest Management", "Guest Services", "Guest Photo (In-House)", "Guest Photo Reg. Card", "Guest Reg Card (Crystal)", "Invoice by Arrival", "Mask Guests"],
  reservations: ["Room Booking", "Amend Booking", "Cancel Booking", "Room Type Booking", "Room Rack Console", "Reserved Guest Messages", "Assign Guest Rooms", "Retentions-Cancel/No Show", "Close Room Inventory"],
  cashiering: ["Cashier Billing", "Guest Folio", "Advance / Deposit", "Invoice by Arrival", "Cashier Report"],
  "day-end": ["Night Audit", "Post Room Charges", "Business Date Closing", "Day End Reports"],
  "guest-history": ["Guest History Search", "Guest Profile", "Repeat Guest Search"],
  housekeeping: ["Room Status", "Room Cleaning", "Clear Room", "Housekeeping Report"],
  concierge: ["Guest Requests", "Wake-up Calls", "Luggage Register"],
  reports: ["In-house List", "Expected Arrivals", "Expected Departures", "Actual Check-in", "Actual Checkout History", "Forecast", "Tariff for the Day", "FO Cashier Report"],
  lookups: ["Room Types", "Room Numbers", "Market Segments", "Sources"],
  sms: ["SMS Templates", "SMS Configuration", "Message Log"],
  setup: ["Hotel Profile", "User Management", "Role Permissions", "System Settings"],
};

function FrontOfficeHome() {
  const [active, setActive] = useState<string>("registrations");
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const activeSection = sections.find((section) => section.id === active) ?? sections[0];
  const ActiveIcon = activeSection.icon;

  function openAction(label: string) {
    setNotice("");
    if (["Room Booking", "Amend Booking", "Cancel Booking", "Room Type Booking", "Assign Guest Rooms", "Retentions-Cancel/No Show", "Close Room Inventory", "Express Check-in", "Reservation Check-in", "Walk-ins", "Guest Management", "Guest Photo (In-House)", "Guest Photo Reg. Card"].includes(label)) {
      void navigate({ to: "/front-office/reservations" });
      return;
    }
    if (["Room Rack Console", "Room Floor Plan Display"].includes(label)) {
      void navigate({ to: "/front-office/room-chart" });
      return;
    }
    if (label === "Room Status" || label === "Room Cleaning" || label === "Clear Room") {
      void navigate({ to: "/front-office/room-status" });
      return;
    }
    if (["Expected Arrivals", "Expected Departures", "In-house List", "Actual Check-in", "Actual Checkout History", "Forecast"].includes(label)) {
      void navigate({ to: "/front-office/reservations" });
      return;
    }
    setNotice(label + " is not yet connected to a complete operational workflow.");
  }

  return (
    <section className="min-h-[calc(100vh-112px)] bg-white text-[#303030]">
      <div className="grid min-h-[calc(100vh-112px)] grid-cols-1 lg:grid-cols-[minmax(300px,42%)_minmax(0,58%)]">
        <nav aria-label="Front Office sections" className="border-b border-[#d9c9a8] bg-[#fbf0d8] lg:border-b-0 lg:border-r lg:border-[#d4c7aa]">
          {sections.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => { setActive(id); setNotice(""); }}
              aria-current={active === id ? "page" : undefined}
              className={`flex min-h-[38px] w-full items-center gap-3 border-b border-[#fffaf0] px-3 text-left text-[14px] font-semibold leading-tight hover:bg-[#f7e6c3] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#e78613] ${active === id ? "bg-[#f7e6c3] text-[#29251f]" : "bg-transparent text-[#302d28]"}`}>
              <Icon className="size-[16px] shrink-0 text-[#6e6250]" strokeWidth={1.8} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <main className="min-w-0 bg-white">
          <div className="flex h-[54px] items-center justify-center border-b border-[#ded8ca]">
            <h1 className="text-[19px] font-semibold tracking-[0.01em] text-[#45413b]">FRONT OFFICE</h1>
          </div>
          <div className="px-4 pb-5 pt-2 sm:px-5">
            <div className="mb-1 flex min-h-[27px] items-center gap-2 border-b border-[#eee9df] pb-1 text-[12px] font-semibold text-[#5b5142]">
              <ActiveIcon className="size-4 text-[#8b6b39]" />
              <span>{activeSection.label.replace(/\.\.$/, "")}</span>
            </div>
            <div className="flex flex-col">
              {actions[active].map((label) => (
                <button key={label} type="button" onClick={() => openAction(label)}
                  className="flex min-h-[35px] items-center border-b border-transparent px-2 text-left text-[14px] font-normal text-[#303030] hover:border-[#e8ddc8] hover:bg-[#fff8eb] hover:text-[#9b5709] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#e78613]">
                  {label}
                </button>
              ))}
            </div>
            {notice && <div role="status" className="mt-4 border border-[#d8c8a8] bg-[#fff8e9] px-3 py-2 text-[11px] text-[#5e5038]">{notice}</div>}
          </div>
        </main>
      </div>
    </section>
  );
}
