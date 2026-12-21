import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createPageHead } from "@/lib/page-head";
import {
  BadgeCheck, BookOpen, CalendarCheck, ClipboardList, ConciergeBell, CreditCard,
  FileBarChart, FileCog, History, House, MessageSquare, Search, Settings, UserRound,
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

  function openAction(label: string) {
    setNotice("");
    if (["Room Booking", "Amend Booking", "Cancel Booking", "Room Type Booking", "Express Check-in", "Reservation Check-in", "Walk-ins"].includes(label)) {
      void navigate({ to: "/front-office/reservations" });
      return;
    }
    if (["Room Rack Console", "Room Floor Plan Display"].includes(label)) {
      void navigate({ to: "/front-office/room-chart" });
      return;
    }
    if (label === "Room Status") {
      setNotice("Room Status screen is being aligned to the approved legacy reference and will be connected in the next implementation step.");
      return;
    }
    setNotice(label + " is listed in the Front Office menu. Its operational screen is not connected yet.");
  }

  const activeSection = sections.find((section) => section.id === active) ?? sections[0];
  const ActiveIcon = activeSection.icon;

  return (
    <section className="min-h-[calc(100vh-112px)] bg-white text-[#333]">
      <div className="flex min-h-[44px] items-center justify-center border-b border-[#ded8ca] bg-white">
        <h1 className="text-[19px] font-semibold tracking-[0.01em] text-[#45413b]">FRONT OFFICE</h1>
      </div>
      <div className="grid min-h-[calc(100vh-156px)] grid-cols-1 lg:grid-cols-[minmax(310px,44%)_minmax(0,56%)]">
        <nav aria-label="Front Office sections" className="border-b border-[#d9c9a8] bg-[#fbf0d8] lg:border-b-0 lg:border-r lg:border-[#d4c7aa]">
          {sections.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => { setActive(id); setNotice(""); }}
              aria-current={active === id ? "page" : undefined}
              className={`flex min-h-[38px] w-full items-center gap-3 border-b border-[#fffaf0] px-3 text-left text-[14px] font-semibold leading-tight transition-colors hover:bg-[#f7e6c3] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#e78613] ${active === id ? "bg-[#f7e6c3] text-[#2d2922]" : "bg-transparent text-[#302d28]"}`}
            >
              <Icon className="size-[16px] shrink-0 text-[#6e6250]" strokeWidth={1.8} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="min-w-0 bg-white px-4 py-3 sm:px-5">
          <div className="mb-2 flex items-center gap-2 border-b border-[#eee9df] pb-2 text-[12px] font-semibold text-[#5b5142]">
            <ActiveIcon className="size-4 text-[#8b6b39]" />
            <span>{activeSection.label.replace(/\.\.$/, "")}</span>
          </div>
          <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
            {actions[active].map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => openAction(label)}
                className="flex min-h-[36px] items-center border-b border-transparent px-1 text-left text-[14px] font-normal text-[#303030] hover:border-[#e8ddc8] hover:bg-[#fff8eb] hover:text-[#9b5709] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#e78613]"
              >
                {label}
              </button>
            ))}
          </div>
          {notice && <div role="status" className="mt-4 border border-[#d8c8a8] bg-[#fff8e9] px-3 py-2 text-[11px] text-[#5e5038]">{notice}</div>}
        </div>
      </div>
    </section>
  );
}
