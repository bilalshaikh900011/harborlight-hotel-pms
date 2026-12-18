import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BedDouble, FileText, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { navigationItems } from "@/lib/navigation";
import { demoRooms } from "@/lib/demo/seed";
import { reservationViews } from "@/lib/demo/selectors";
import { t } from "@/lib/messages";

export function GlobalSearch({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();
  const results = useMemo(() => {
    const screens = navigationItems.filter((item) => item.label.toLowerCase().includes(normalized)).slice(0, 5);
    if (!normalized) return { screens, rooms: [], reservations: [] };
    const rooms = demoRooms.filter((room) => room.number.includes(normalized) || room.type.toLowerCase().includes(normalized)).slice(0, 4);
    const reservations = reservationViews.filter((reservation) =>
      reservation.guest.name.toLowerCase().includes(normalized) ||
      reservation.confirmationCode.toLowerCase().includes(normalized) ||
      reservation.roomNumber?.includes(normalized),
    ).slice(0, 5);
    return { screens, rooms, reservations };
  }, [normalized]);
  const empty = normalized && results.screens.length + results.rooms.length + results.reservations.length === 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[16%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogHeader className="sr-only">
          <DialogTitle>{t.shell.searchTitle}</DialogTitle>
          <DialogDescription>{t.shell.searchHint}</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-3 border-b px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <Input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.shell.globalSearch} className="h-13 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0" aria-label={t.shell.searchTitle} />
          <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">ESC</kbd>
        </div>
        <div className="max-h-[55vh] overflow-y-auto p-2">
          {empty ? <p className="px-3 py-8 text-center text-sm text-muted-foreground">{t.shell.searchEmpty}</p> : null}
          {results.screens.length ? <SearchGroup label={t.shell.navigationResults}>{results.screens.map((item) => (
            <Link key={item.to} to={item.to} onClick={() => onOpenChange(false)} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm hover:bg-accent focus-visible:bg-accent">
              <item.icon className="size-4 text-muted-foreground" /><span className="flex-1">{item.label}</span><ArrowRight className="size-3.5 text-muted-foreground" />
            </Link>
          ))}</SearchGroup> : null}
          {results.rooms.length ? <SearchGroup label={t.common.rooms}>{results.rooms.map((room) => (
            <Link key={room.id} to="/front-office/room-chart" search={{ q: room.number }} onClick={() => onOpenChange(false)} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm hover:bg-accent focus-visible:bg-accent">
              <BedDouble className="size-4 text-muted-foreground" /><span className="flex-1">Room {room.number} · {room.type}</span><span className="text-xs text-muted-foreground">{t.common.floor} {room.floor}</span>
            </Link>
          ))}</SearchGroup> : null}
          {results.reservations.length ? <SearchGroup label={t.shell.operationalResults}>{results.reservations.map((reservation) => (
            <Link key={reservation.id} to="/front-office/reservations" search={{ q: reservation.confirmationCode }} onClick={() => onOpenChange(false)} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm hover:bg-accent focus-visible:bg-accent">
              <FileText className="size-4 text-muted-foreground" /><span className="min-w-0 flex-1 truncate">{reservation.guest.name}<span className="ml-2 font-mono text-xs text-muted-foreground">{reservation.confirmationCode}</span></span><span className="text-xs text-muted-foreground">{reservation.roomNumber ?? t.common.notAssigned}</span>
            </Link>
          ))}</SearchGroup> : null}
        </div>
        <div className="border-t bg-muted/45 px-4 py-2 text-[11px] text-muted-foreground">{t.common.demoNotice}</div>
      </DialogContent>
    </Dialog>
  );
}

function SearchGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return <section className="mb-2 last:mb-0"><h3 className="px-3 py-2 text-[10px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">{label}</h3>{children}</section>;
}
