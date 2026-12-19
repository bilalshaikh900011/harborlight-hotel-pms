import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "@tanstack/react-router";
import { Bell, Boxes, CalendarDays, ChartColumn, ChevronDown, CircleHelp, Clock3, Database, FileClock, Headset, Hotel, Keyboard, ListTodo, LogOut, Megaphone, Phone, RefreshCw, Settings2, Utensils, Users, Wrench } from "lucide-react";
import { toast } from "sonner";
import type { AuthState } from "@/lib/auth";
import { logoutFromSupabase } from "@/lib/auth";
import { BrandMark } from "./brand-mark";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { DEMO_BUSINESS_DATE } from "@/lib/demo/seed";
import { formatDemoDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const navigation = [
  { label: "Registrations..", key: "registration", items: ["Express Check-in", "Reservation Check-in", "Walk-ins", "Special Rooms Checkin", "Guest Management", "Guest Services"] },
  { label: "Reservations..", key: "reservations", items: ["Reservation Entry", "Quick Booking", "Room Type / Rack Reservations", "Amend Reservation", "Cancel Reservation"] },
  { label: "Cashiering..", key: "cashiering", items: ["Cashier Billing", "Invoice by Arrival", "Guest Folio", "Advance / Deposit"] },
  { label: "Day End Process..", key: "dayend", items: ["Night Audit", "Business Date Closing", "Day End Reports"] },
  { label: "Guest History..", key: "history", items: ["Guest History", "Guest Profile", "Repeat Guest Search"] },
  { label: "House Keeping..", key: "housekeeping", items: ["Room Status", "Housekeeping Control", "Out of Order / Service"] },
  { label: "Reports..", key: "reports", items: ["In-house List", "Expected Arrivals", "Expected Departures", "Actual Check-in", "Actual Checkout History", "Forecast", "Tariff for the Day", "FO Cashier Report"] },
  { label: "Lookups..", key: "lookups", items: ["Room Types", "Room Numbers", "Market Segments", "Sources"] },
  { label: "SMS Setup..", key: "sms", items: ["SMS Templates", "Message History"] },
  { label: "Setup..", key: "setup", items: ["Hotel Configuration", "User Setup", "Rate Codes", "Company / Agent Master"] },
] as const;

const moduleToolbar = [
  [Hotel, "Front Office"], [Utensils, "Point of Sale"], [ChartColumn, "Accounts Receivable"],
  [Megaphone, "Sales & Marketing"], [CalendarDays, "Banquets"], [Phone, "Telephones"],
  [Boxes, "Materials Management"], [ChartColumn, "F&B Costing"], [Users, "Payroll"],
  [Wrench, "Maintenance"], [Settings2, "System Administration"],
] as const;

const lastUsed = ["Guest Registration", "Reservation Entry", "Room Status", "Guest Management", "Cashier Billing", "Room Floor Plan", "In-house Guest List", "Company Master", "Room Type Master"];
const footerActions = [
  [Database, "Connect"], [RefreshCw, "Sys Update"], [Keyboard, "HotKey"],
  [Settings2, "Other"], [Bell, "Events"], [FileClock, "Last Updated"],
  [ListTodo, "To-Do"], [CircleHelp, "Load Form"],
] as const;

export function AppShell({ auth }: { auth: AuthState }) {
  const navigate = useNavigate();
  const [clock, setClock] = useState("");
  const [expanded, setExpanded] = useState<string[]>(["registration"]);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const update = () => setClock(new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "medium",
    }).format(new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  async function signOut() {
    try {
      await logoutFromSupabase();
      await navigate({ to: "/login" });
    } catch {
      toast.error("Sign-out could not be completed. Please try again.");
    }
  }

  function openFunction(label: string) {
    setMobileMenu(false);
    if (["Express Check-in", "Reservation Check-in", "Walk-ins", "Special Rooms Checkin", "Guest Registration"].includes(label)) {
      void navigate({ to: "/front-office/registration/" });
      return;
    }
    if (label === "Reservation Entry" || label === "Amend Reservation") {
      void navigate({ to: "/front-office/reservations" });
      return;
    }
    toast.info(label + " is listed in the application menu. Its workflow will be connected in a later milestone.");
  }

  function toggleGroup(key: string) {
    setExpanded((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key]);
  }

  const displayName = auth.user?.displayName ?? "Staff User";
  return (
    <div className="ids-desktop flex min-h-screen flex-col bg-[#e7e3d9] text-[#222]">
      <header className="ids-titlebar flex min-h-[58px] flex-wrap items-center gap-2 border-b border-[#9c5b25] bg-[#e77b2c] px-3 py-2 text-white shadow-sm">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandMark className="size-9 rounded-sm border border-white/35 bg-[#fff4e8] text-[#a84f13]" />
          <div className="min-w-0">
            <div className="truncate text-[14px] font-bold tracking-[0.08em]">GLOBAL PALACE HOTELS & BANQUETS</div>
            <div className="text-[10px] font-medium tracking-[0.14em] text-[#fff0df]">HYDERABAD · HOTEL MANAGEMENT SYSTEM</div>
          </div>
        </div>
        <div className="hidden min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto px-2 lg:flex">
          {moduleToolbar.map(([Icon, label], index) => <button type="button" key={label} aria-label={label} title={label}
            onClick={() => toast.info(label + " module is not connected in this build yet.")}
            className={cn("flex size-8 shrink-0 items-center justify-center border border-white/20 text-white/90 hover:bg-black/10", index === 0 && "border-white/60 bg-white/20")}>
            <Icon className="size-4" />
          </button>)}
          <button type="button" aria-label="24/7 Support" title="24/7 Support" onClick={() => toast.info("Support integration is not connected yet.")}
            className="ml-1 flex size-8 shrink-0 items-center justify-center border border-white/30 text-white hover:bg-black/10"><Headset className="size-4" /></button>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
          <span className="hidden xl:inline">Business Date: {formatDemoDate(DEMO_BUSINESS_DATE)}</span>
          <span className="hidden md:inline">{clock}</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 gap-2 px-2 text-white hover:bg-black/10 hover:text-white">
                <span className="max-w-32 truncate">{displayName}</span><ChevronDown className="size-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{auth.user?.email ?? displayName}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => void signOut()}><LogOut className="mr-2 size-4" />Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className={cn("ids-leftnav w-[226px] shrink-0 overflow-y-auto border-r border-[#c5b9a7] bg-[#e8dfd0] p-2", mobileMenu ? "block" : "hidden lg:block")}>
          <div className="mb-2 border-b border-[#c6b8a3] px-2 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[#6d543a]">Front Office</div>
          {navigation.map((group) => {
            const isOpen = expanded.includes(group.key);
            return (
              <div key={group.key} className="mb-1">
                <button type="button" aria-expanded={isOpen} onClick={() => toggleGroup(group.key)}
                  className={cn("flex min-h-9 w-full items-center justify-between border border-transparent px-3 text-left text-[12px] font-semibold text-[#453b30] hover:border-[#c7b49a] hover:bg-[#f8f4ed]", isOpen && "border-[#d0c0a9] bg-[#f4eee4]")}>
                  <span>{group.label}</span><span className="text-[10px] text-[#8b7861]">{isOpen ? "−" : "+"}</span>
                </button>
                {isOpen && <div className="ml-3 border-l border-[#c9b89f] pl-2">
                  {group.items.map((item) => <button type="button" key={item} onClick={() => openFunction(item)}
                    className="block min-h-8 w-full border-b border-[#ddd2c2] px-2 text-left text-[11px] text-[#5b5044] hover:bg-[#fbf8f2] hover:text-[#9a4d19]">{item}</button>)}
                </div>}
              </div>
            );
          })}
        </aside>

        <main className="min-w-0 flex-1 bg-[#f8f8f6]">
          <div className="flex min-h-8 flex-wrap items-center justify-between gap-2 border-b border-[#dedbd4] bg-[#f0eee9] px-3 py-1.5 text-[11px]">
            <button type="button" className="font-semibold text-[#554b40] lg:hidden" onClick={() => setMobileMenu((value) => !value)}>{mobileMenu ? "Hide Navigation" : "Show Navigation"}</button>
            <span className="hidden font-semibold text-[#554b40] lg:inline">FRONT OFFICE</span>
            <span className="text-[#82786b]">Property: Global Palace · {formatDemoDate(DEMO_BUSINESS_DATE)}</span>
          </div>
          <div className="min-h-[calc(100vh-110px)]"><Outlet /></div>
        </main>

        <aside className="hidden w-[225px] shrink-0 border-l border-[#c5b9a7] bg-[#f0ece4] p-2 xl:block">
          <div className="mb-2 border-b border-[#cfc3b1] px-2 py-2 text-[11px] font-bold tracking-[0.08em] text-[#725a40]">LAST USED</div>
          {lastUsed.map((label, index) => <button key={label} type="button" onClick={() => openFunction(label)}
            className="flex min-h-8 w-full items-center gap-2 border-b border-[#e2dbd0] px-2 text-left text-[11px] text-[#51483e] hover:bg-white">
            <span className="w-4 text-right text-[10px] text-[#9c7951]">{index + 1}.</span>{label}
          </button>)}
        </aside>
      </div>

      <footer className="ids-statusbar flex min-h-10 flex-wrap items-center gap-1 border-t border-[#b6a38b] bg-[#e8dfd0] px-2 py-1">
        {footerActions.map(([Icon, label]) => <button type="button" key={label} onClick={() => toast.info(label + " is not connected in this build yet.")}
          className="inline-flex h-7 items-center gap-1.5 border border-[#c7b69e] bg-[#f7f2e9] px-2 text-[10px] text-[#574b3e] shadow-[inset_0_1px_0_white] hover:bg-white">
          <Icon className="size-3.5" />{label}
        </button>)}
        <span className="ml-auto flex items-center gap-1.5 px-2 text-[10px] text-[#6d6256]"><Clock3 className="size-3" />{clock}</span>
      </footer>
    </div>
  );
}
