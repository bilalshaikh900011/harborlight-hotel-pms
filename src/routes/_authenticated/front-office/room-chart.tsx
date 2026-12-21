import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Printer, Search } from "lucide-react";
import { createPageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/front-office/room-chart")({
  head: () => createPageHead("Room Chart", "Desktop-style room rack and availability chart."),
  component: RoomChartPage,
});

const roomTypes = ["STT", "DLX", "DTQ", "DLX", "SUT", "DLX", "DLX", "DTQ", "DLX", "STW"] as const;
const rooms = Array.from({ length: 40 }, (_, i) => ({
  number: `${Math.floor(i / 10) + 1}0${(i % 10) + 1}`,
  floor: Math.floor(i / 10) + 1,
  type: roomTypes[i % 10],
}));

function RoomChartPage() {
  const [anchor, setAnchor] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [query, setQuery] = useState("");
  const [floor, setFloor] = useState("ALL");
  const [selected, setSelected] = useState<string | null>(null);
  const dates = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(anchor);
    d.setDate(anchor.getDate() + i);
    return d;
  }), [anchor]);
  const visibleRooms = rooms.filter(r => (floor === "ALL" || String(r.floor) === floor) && r.number.includes(query.trim()));
  const shift = (amount: number) => setAnchor(old => {
    const next = new Date(old);
    next.setDate(next.getDate() + amount * 7);
    return next;
  });

  return (
    <section className="min-h-full bg-[#f5f0e2] p-2 text-[#302b23]">
      <div className="border border-[#978b75] bg-[#fffdf7] shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c9bea8] bg-[#f5ecd8] px-3 py-2">
          <div><h1 className="text-[14px] font-semibold">Room Rack / Room Chart</h1><p className="text-[10px] text-[#776c59]">GLOBAL PALACE HOTELS &amp; BANQUETS · 40 Physical Rooms</p></div>
          <Link to="/front-office/room-status" className="border border-[#a99b83] bg-white px-3 py-1.5 text-[11px] hover:bg-[#fff8e9]">Open Room Status</Link>
        </header>
        <div className="flex flex-wrap items-center gap-2 border-b border-[#c9bea8] bg-[#f8f2e5] p-2 text-[11px]">
          <label className="flex items-center gap-1">Floor <select value={floor} onChange={e => setFloor(e.target.value)} className="h-7 border border-[#b5a990] bg-white px-2"><option>ALL</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option></select></label>
          <label className="flex items-center gap-1"><Search className="size-3.5"/> Room # <input value={query} onChange={e => setQuery(e.target.value.replace(/[^0-9]/g, ""))} className="h-7 w-20 border border-[#b5a990] bg-white px-2"/></label>
          <div className="ml-auto flex items-center gap-1">
            <button onClick={() => shift(-1)} className="grid size-7 place-items-center border border-[#b5a990] bg-white"><ChevronLeft className="size-4"/></button>
            <span className="min-w-36 text-center font-semibold">{dates[0].toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })} — {dates[6].toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span>
            <button onClick={() => shift(1)} className="grid size-7 place-items-center border border-[#b5a990] bg-white"><ChevronRight className="size-4"/></button>
          </div>
          <button onClick={() => window.print()} className="flex h-7 items-center gap-1 border border-[#a99b83] bg-white px-3"><Printer className="size-3.5"/> Print</button>
        </div>
        <div className="overflow-x-auto bg-white">
          <div className="min-w-[920px]">
            <div className="grid grid-cols-[92px_64px_repeat(7,minmax(95px,1fr))] border-b border-[#a99b83] bg-[#e9e1d1] text-[10px] font-semibold">
              <div className="border-r border-[#c9bea8] px-2 py-2">ROOM</div><div className="border-r border-[#c9bea8] px-2 py-2">TYPE</div>
              {dates.map(d => <div key={d.toISOString()} className="border-r border-[#c9bea8] px-1 py-2 text-center">{d.toLocaleDateString("en-GB", { weekday: "short" })}<div className="font-normal">{d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" })}</div></div>)}
            </div>
            {visibleRooms.map((room, index) => (
              <div key={room.number} className={`grid grid-cols-[92px_64px_repeat(7,minmax(95px,1fr))] border-b border-[#d9d2c4] text-[10px] ${index % 10 === 0 ? "border-t-2 border-t-[#9f8c68]" : ""}`}>
                <div className="flex items-center border-r border-[#d9d2c4] bg-[#f8f3e9] px-2 py-2 font-semibold">{room.number}</div>
                <div className="flex items-center border-r border-[#d9d2c4] bg-[#fbfaf6] px-2 py-2">{room.type}</div>
                {dates.map(d => <button key={d.toISOString()} onClick={() => setSelected(room.number)} title={`Room ${room.number} · ${d.toLocaleDateString()}`} className="min-h-10 border-r border-[#e4ded2] bg-[#d8f0d7] px-1 py-2 text-center text-[#28572a] hover:bg-[#c7e8c6]">Available</button>)}
              </div>
            ))}
            {visibleRooms.length === 0 && <div className="p-8 text-center text-[12px] text-[#766c5b]">No rooms match this filter.</div>}
          </div>
        </div>
        <footer className="flex flex-wrap items-center gap-4 border-t border-[#b8aa91] bg-[#f5ecd8] px-3 py-2 text-[10px]">
          <span className="flex items-center gap-1"><i className="size-3 border border-[#82b57e] bg-[#d8f0d7]"/> Available</span>
          <span className="text-[#6d6250]">All rooms begin clean and available in the demo. Reservation and occupancy bars will appear when operational booking records are connected.</span>
          <span className="ml-auto">{visibleRooms.length} / 40 Rooms</span>
        </footer>
      </div>
      {selected && <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-3" role="dialog" aria-modal="true"><div className="w-full max-w-sm border border-[#95866c] bg-[#fffdf7] shadow-xl"><header className="flex items-center justify-between border-b border-[#c9bea8] bg-[#f5ecd8] px-3 py-2 text-[12px] font-semibold">Room {selected}<button onClick={() => setSelected(null)}>✕</button></header><div className="p-4 text-[11px]"><p>Selected room and date cell.</p><p className="mt-2 text-[#756a58]">This chart currently displays the clean demo availability baseline. Reservation bars and room transfers will be driven by the booking workflow when connected.</p><button onClick={() => setSelected(null)} className="mt-4 border border-[#a99b83] bg-white px-3 py-1.5">Close</button></div></div></div>}
    </section>
  );
}
