import { BedDouble, BookOpenCheck, CalendarPlus, ChartNoAxesCombined, ClipboardList, DoorOpen, Grid3X3, LogIn, LogOut, LayoutDashboard, UsersRound, WalletCards } from "lucide-react";
import { t } from "./messages";

export const navigationItems = [
  { to: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard, section: "overview" },
  { to: "/front-office/in-house", label: t.nav.inHouse, icon: BookOpenCheck, section: "frontOffice" },
  { to: "/front-office/due-in", label: t.nav.dueIn, icon: LogIn, section: "frontOffice" },
  { to: "/front-office/due-out", label: t.nav.dueOut, icon: LogOut, section: "frontOffice" },
  { to: "/front-office/reservations", label: t.nav.reservations, icon: ClipboardList, section: "frontOffice" },
  { to: "/front-office/reservations/new", label: t.nav.createReservation, icon: CalendarPlus, section: "frontOffice" },
  { to: "/front-office/room-status", label: "Room Status", icon: BedDouble, section: "frontOffice" },
  { to: "/front-office/room-chart", label: "Room Chart", icon: Grid3X3, section: "frontOffice" },
  { to: "/front-office/guests", label: t.nav.guestProfiles, icon: UsersRound, section: "frontOffice" },
  { to: "/front-office/folios", label: t.nav.folios, icon: WalletCards, section: "frontOffice" },
  { to: "/front-office/reports", label: t.nav.reports, icon: ChartNoAxesCombined, section: "frontOffice" },
] as const;

export const utilityNavigation = { roomChart: DoorOpen };
