import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate, useRouter } from "@tanstack/react-router";
import { Bell, Boxes, CalendarDays, ChartColumn, ChevronDown, CircleHelp, Clock3, Database, FileClock, Headset, Hotel, Keyboard, ListTodo, LogOut, Megaphone, Phone, RefreshCw, Settings2, Utensils, Users, Wrench } from "lucide-react";
import type { AuthState } from "@/lib/auth";
import { logoutFromSupabase } from "@/lib/auth";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { DEMO_BUSINESS_DATE } from "@/lib/demo/seed";
import { formatDemoDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const navigation = [
  { label: "Registrations..", key: "registration", items: ["Express Check-in", "Reservation Check-in", "Walk-ins", "Special Rooms Checkin", "Guest Management", "Guest Services"] },
  { label: "Reservations..", key: "reservations", items: ["Room Booking", "Amend Booking", "Cancel Booking", "Room Type Booking", "Room Rack Console", "Reserved Guest Messages", "Assign Guest Rooms", "Retentions-Cancel/No Show", "Close Room Inventory"] },
  { label: "Cashiering..", key: "cashiering", items: ["Cashier Billing", "Invoice by Arrival", "Guest Folio", "Advance / Deposit"] },
  { label: "Day End process..", key: "dayend", items: ["Night Audit", "Business Date Closing", "Day End Reports"] },
  { label: "Guest History..", key: "history", items: ["Guest History", "Guest Profile", "Repeat Guest Search"] },
  { label: "Reports..", key: "reports", items: ["In-house List", "Expected Arrivals", "Expected Departures", "Actual Check-in", "Actual Checkout History", "Forecast", "Tariff for the Day", "FO Cashier Report"] },
  { label: "Lookups..", key: "lookups", items: ["Room Status", "Room Types", "Room Numbers", "Market Segments", "Sources"] },
] as const;

const moduleToolbar = [
  [Hotel, "Front Office"], [CalendarDays, "Reservations"], [ChartColumn, "Accounts"], [Users, "Guests"],
  [Megaphone, "Sales"], [Boxes, "Materials"], [Utensils, "Food & Beverage"], [Phone, "Telephones"],
  [Wrench, "Maintenance"], [Settings2, "Administration"],
] as const;

const footerActions = [
  [Database, "FX Connect"], [RefreshCw, "SOS Update"], [Keyboard, "HotKey"],
  [Settings2, "Other"], [Bell, "Events"], [FileClock, "Last Updated"],
  [ListTodo, "To-Do"], [CircleHelp, "Load Form"],
] as const;

export function AppShell({ auth }: { auth: AuthState }) {
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  const isDashboard = pathname === "/dashboard";
  const router = useRouter();
  const [clock, setClock] = useState("");
  const [businessDate, setBusinessDate] = useState(DEMO_BUSINESS_DATE);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>("lookups");
  const [stats, setStats] = useState({ arrivals: 0, departures: 0, checkIns: 0, walkIns: 0, roomsToSell: 40, inhouseGuests: 0, extraChildren: 0 });

  useEffect(() => {
    const savedBusinessDate = window.localStorage.getItem("global-palace-pms-business-date-v1");
    if (savedBusinessDate && /^\d{4}-\d{2}-\d{2}$/.test(savedBusinessDate)) {
      setBusinessDate(savedBusinessDate);
    } else {
      const current = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
      setBusinessDate(current);
      window.localStorage.setItem("global-palace-pms-business-date-v1", current);
    }
  }, []);

  useEffect(() => {
    const update = () => setClock(new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "medium",
    }).format(new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const refresh = () => {
      try {
        const rows = JSON.parse(window.localStorage.getItem("global-palace-pms-reservations-v1") ?? "[]") as Array<{ arrival?: string; departure?: string; status?: string; adults?: number; children?: number; walkIn?: boolean }>;
        const businessDate = window.localStorage.getItem("global-palace-pms-business-date-v1") ?? DEMO_BUSINESS_DATE;
        const inhouse = rows.filter(row => row.status === "Checked-in");
        setStats({
          arrivals: rows.filter(row => row.status === "Confirmed" && row.arrival === businessDate).length,
          departures: inhouse.filter(row => row.departure === businessDate).length,
          checkIns: inhouse.length,
          walkIns: inhouse.filter(row => row.walkIn).length,
          roomsToSell: Math.max(0, 40 - inhouse.length),
          inhouseGuests: inhouse.reduce((sum, row) => sum + Number(row.adults ?? 0) + Number(row.children ?? 0), 0),
          extraChildren: inhouse.reduce((sum, row) => sum + Number(row.children ?? 0), 0),
        });
      } catch { /* Keep last valid statistics if local demo data is malformed. */ }
    };
    refresh();
    const timer = window.setInterval(refresh, 2500);
    window.addEventListener("focus", refresh);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [businessDate]);
  async function signOut() {
    try {
      await logoutFromSupabase();
      await router.invalidate();
      await navigate({ to: "/login", replace: true });
    } catch {
      toast.error("Sign-out could not be completed. Please try again.");
    }
  }

  const displayName = auth.user?.displayName ?? "";
  return (
    <div className="ids-desktop flex h-dvh min-h-[600px] flex-col overflow-hidden bg-[#e7e3d9] text-[#222]">
      <header className="flex min-h-[40px] shrink-0 items-center justify-between border-b border-[#c9c9c9] bg-[#fafafa] px-3 text-[#303030]">
        <div className="min-w-0">
          <div className="truncate text-[13px] font-semibold tracking-tight">GLOBAL PALACE HOTELS &amp; BANQUETS <span className="font-normal text-[#777]">— HOTEL MANAGEMENT SYSTEM</span></div>
          <div className="flex gap-4 text-[10px] text-[#555]"><span>User</span><span>Info.</span></div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-[10px] text-[#666] xl:inline">Business Date: {formatDemoDate(businessDate)}</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 gap-1 px-2 text-[11px] text-[#444] hover:bg-[#eee]">
                <span className="max-w-36 truncate">{displayName || auth.user?.email || "User"}</span><ChevronDown className="size-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{auth.user?.email ?? "Account"}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => void signOut()}><LogOut className="mr-2 size-4" />Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <nav aria-label="Main modules" className="flex h-[42px] min-h-[42px] shrink-0 items-center gap-0.5 overflow-x-auto border-b border-[#c66b00] bg-[#ff8a00] px-1 shadow-sm">
        {moduleToolbar.map(([Icon, label], index) => (
          <div key={label} title={label} aria-label={label}
            className={cn("flex h-[40px] min-w-[52px] shrink-0 items-center justify-center border-r border-white/15 px-2 text-white/90", index === 0 && "bg-[#e87900] text-white")}>
            <Icon className="size-5 stroke-[1.8]" />
          </div>
        ))}
        <div title="24/7 Support" className="ml-auto mr-1 flex size-8 shrink-0 items-center justify-center border border-white/70 text-white"><Headset className="size-5" /></div>
      </nav>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {!isDashboard && <aside className={cn("ids-leftnav h-full w-full shrink-0 overflow-y-auto border-r border-[#d8cfbd] bg-[#f7f1e5] lg:block lg:w-[20%] xl:w-[19%]", mobileMenu ? "block" : "hidden")}>
          <div className="border-b border-[#ddd2bd] px-4 py-3 text-[17px] font-bold text-[#4d4a45] lg:hidden">FRONT OFFICE MENU</div>
          {navigation.map((group, index) => (
            <div key={group.key} className="border-b border-[#fffdf8]">
              <button type="button" aria-expanded={expandedGroup === group.key}
                onClick={() => setExpandedGroup(current => current === group.key ? null : group.key)}
                className={cn("flex min-h-[26px] w-full items-center gap-1.5 px-2.5 text-left text-[10px] font-semibold text-[#242424] hover:bg-[#f0e4cf]", index === 0 && "border-l-[4px] border-l-[#e88a18]")}>
                <span className="w-5 text-center text-[15px] text-[#746b5e]">{["Ⓡ", "▤", "▣", "◷", "♧", "▧", "⌕"][index]}</span>
                <span className="flex-1">{group.label}</span><ChevronDown className={cn("size-3 transition-transform", expandedGroup === group.key && "rotate-180")} />
              </button>
              {expandedGroup === group.key && <div className="bg-[#fffaf1] py-0">
                {group.items.map(item => <button key={item} type="button"
                  onClick={() => {
                    if (["Express Check-in", "Walk-ins", "Guest Management"].includes(item)) {
                      window.localStorage.setItem("global-pms-pending-front-office-command", item);
                      window.dispatchEvent(new CustomEvent("global-pms-front-office-command", { detail: item }));
                      void navigate({ to: "/front-office/reservations" });
                    }
                    else if (item === "Business Date Closing") {
                      if (window.confirm(`Close business date ${businessDate} and advance to the next date? Complete Night Audit first.`)) {
                        const [year, month, day] = businessDate.split("-").map(Number);
                        const next = new Date(Date.UTC(year, month - 1, day + 1));
                        const nextDate = `${next.getUTCFullYear()}-${String(next.getUTCMonth()+1).padStart(2,"0")}-${String(next.getUTCDate()).padStart(2,"0")}`;
                        window.localStorage.setItem("global-palace-pms-business-date-v1", nextDate);
                        const history = JSON.parse(window.localStorage.getItem("global-palace-pms-business-date-audit-v1") ?? "[]") as Array<{from:string;to:string;at:string}>;
                        history.unshift({ from: businessDate, to: nextDate, at: new Date().toISOString() });
                        window.localStorage.setItem("global-palace-pms-business-date-audit-v1", JSON.stringify(history));
                        setBusinessDate(nextDate);
                        toast.success(`Business Date advanced to ${formatDemoDate(nextDate)}.`);
                      }
                    }
                    else if (item === "Room Status" || item === "Room Cleaning" || item === "Clear Room") void navigate({ to: "/front-office/room-status" });
                    else if (item.includes("Room") && (item.includes("Rack") || item.includes("Floor"))) void navigate({ to: "/front-office/room-chart" });
                    else if (item.includes("Booking") || item.includes("Reservation") || item.includes("Guest Room")) void navigate({ to: "/front-office/reservations" });
                    else if (item.includes("Arrivals") || item.includes("Departures") || item.includes("In-house")) void navigate({ to: "/front-office/reservations" });
                    else toast.info(item + " is available in the module menu; its workflow is being connected.");
                  }}
                  className="block min-h-[20px] w-full border-l-2 border-transparent py-0 pl-7 pr-1.5 text-left text-[9px] text-[#4d473d] hover:border-[#e88a18] hover:bg-[#f7e9d0] hover:text-[#8a4d08]">{item}</button>)}
              </div>}
            </div>
          ))}
        </aside>}

        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
          {!isDashboard && <div className="flex min-h-10 items-center justify-between border-b border-[#e6e0d6] px-4">
            <button type="button" className="text-[11px] font-semibold text-[#574b3d] lg:hidden" onClick={() => setMobileMenu((value) => !value)}>{mobileMenu ? "Hide Menu" : "Front Office Menu"}</button>
            <span className="hidden w-full text-center text-[18px] font-bold text-[#555] lg:block">FRONT OFFICE</span>
            <span className="text-[10px] text-[#8a8176] lg:hidden">{formatDemoDate(DEMO_BUSINESS_DATE)}</span>
          </div>}
          <div className="min-h-0 flex-1 overflow-auto"><Outlet /></div>
        </main>

        {!isDashboard && <aside className="hidden h-full w-[18%] shrink-0 overflow-y-auto border-l border-[#d8cfbd] bg-[#f7f1e5] xl:block">
          <div className="border-b border-[#ddd2bd] px-4 py-3 text-[17px] font-bold tracking-wide text-[#5c554b]">STATISTICS</div>
          <div className="grid grid-cols-2">
            {[
              ["Expected Arrivals", String(stats.arrivals)], ["Expected Departures", String(stats.departures)],
              ["Check-in Rooms", String(stats.checkIns)], ["Walk-in Rooms", String(stats.walkIns)],
              ["Rooms to sell", String(stats.roomsToSell)], ["Registered complaint", "0"],
              ["Inhouse Rooms/Guests", `${stats.checkIns} / ${stats.inhouseGuests}`], ["Extra Adult/Child", `0 / ${stats.extraChildren}`],
              ["Inhouse Foreign Rooms/Guests", "0 / 0"], ["Guest Block", "0"],            ].map(([label, value], index) => (
              <button type="button" key={label} onClick={() => {
                if (label === "Rooms to sell") void navigate({ to: "/front-office/room-chart" });
                else if (label === "Registered complaint") toast.info("Guest complaint register is not configured yet.");
                else void navigate({ to: "/front-office/reservations" });
              }} title={`Open ${label}`} className={cn("flex min-h-[72px] w-full flex-col items-center justify-center border-b border-[#ddd2bd] px-2 py-2 text-center transition-colors hover:bg-[#fff8eb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e58a19]", index % 2 === 0 && "border-r border-[#ddd2bd]")}>
                <span className="mb-2 text-[10px] text-[#49443d]">{label}</span>
                <span className="text-[20px] font-semibold leading-none text-[#e58a19]">{value}</span>
              </button>
            ))}
          </div>
          <div className="px-3 py-2 text-center text-[9px] text-[#988b78]">Select a statistic to open its Front Office register.</div>
        </aside>}
      </div>

      <footer className="flex min-h-[30px] shrink-0 flex-nowrap items-center gap-1 overflow-x-auto border-t border-[#a18d6d] bg-[#9d8968] px-2 py-1">
        {footerActions.map(([Icon, label]) => (
          <button type="button" key={label} title={label}
            onClick={() => {
              if (label === "Last Updated") toast.info("System build and data timestamps will be shown here.");
              else if (label === "HotKey") toast.info("Keyboard shortcuts: F2 New Reservation · F4 Search · F8 Room Status (shortcuts are being enabled).");
              else if (label === "To-Do") toast.info("Front Office task list is being connected.");
              else if (label === "Load Form") toast.info("Select a function from the module menu to load its form.");
              else toast.info(label + " utility is not connected to a live service yet.");
            }}
            className="inline-flex h-5 shrink-0 cursor-pointer items-center gap-1 border border-[#d5c6a9] bg-[#f4ead6] px-1.5 text-[9px] text-[#4e4639] shadow-[inset_0_1px_0_white] hover:bg-white hover:text-[#8a4d08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e88a18]">
            <Icon className="size-3.5" />{label}
          </button>
        ))}
        <span className="ml-auto flex shrink-0 items-center gap-1.5 px-2 text-[9px] text-white"><Clock3 className="size-3" />{clock}</span>
      </footer>
    </div>
  );
}
