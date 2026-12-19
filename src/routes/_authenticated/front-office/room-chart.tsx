import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Activity, BedDouble, CheckCircle2, CircleAlert, Filter, RefreshCw } from "lucide-react";
import { createPageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/front-office/room-chart")({
  validateSearch: undefined,
  head: () => createPageHead("Room Status", "Front Office room status and housekeeping overview."),
  component: RoomStatusPage,
});

type RoomState = "Vacant Clean" | "Vacant Dirty" | "Occupied" | "Reserved" | "Out of Order" | "Out of Service";
type Room = { id: number; number: string; type: string; state: RoomState };

const initialRooms: Room[] = Array.from({ length: 40 }, (_, index) => ({
  id: index + 1,
  number: `R${String(index + 1).padStart(2, "0")}`,
  type: "Unassigned",
  state: "Vacant Clean",
}));

const stateStyles: Record<RoomState, string> = {
  "Vacant Clean": "border-emerald-300 bg-emerald-50 text-emerald-800",
  "Vacant Dirty": "border-amber-300 bg-amber-50 text-amber-800",
  Occupied: "border-rose-300 bg-rose-50 text-rose-800",
  Reserved: "border-sky-300 bg-sky-50 text-sky-800",
  "Out of Order": "border-slate-400 bg-slate-100 text-slate-700",
  "Out of Service": "border-violet-300 bg-violet-50 text-violet-800",
};

function RoomStatusPage() {
  const [rooms, setRooms] = useState(initialRooms);
  const [filter, setFilter] = useState<"All" | RoomState>("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [showReset, setShowReset] = useState(false);

  const visibleRooms = useMemo(() => rooms.filter((room) =>
    (filter === "All" || room.state === filter) &&
    room.number.toLowerCase().includes(query.toLowerCase())
  ), [rooms, filter, query]);

  const counts = useMemo(() => rooms.reduce((acc, room) => {
    acc[room.state] += 1;
    return acc;
  }, {
    "Vacant Clean": 0, "Vacant Dirty": 0, Occupied: 0, Reserved: 0,
    "Out of Order": 0, "Out of Service": 0,
  } as Record<RoomState, number>), [rooms]);

  const updateSelected = (state: RoomState) => {
    if (!selected) return;
    setRooms((current) => current.map((room) => room.number === selected ? { ...room, state } : room));
    setSelected(null);
  };

  return (
    <section className="p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#d8d4cc] pb-2">
        <div>
          <h1 className="text-[15px] font-bold text-[#3d3933]">Room Status</h1>
          <p className="mt-0.5 text-[11px] text-[#80776b]">Front Office · Room inventory and housekeeping condition</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowReset(true)} className="flex items-center gap-1 border border-[#c9bba7] bg-[#f8f5ef] px-2 py-1.5 text-[11px] text-[#5d5143] hover:bg-white"><RefreshCw className="size-3.5" /> Reset demo</button>
        </div>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {(["Vacant Clean", "Vacant Dirty", "Occupied", "Reserved", "Out of Order", "Out of Service"] as RoomState[]).map((state) => (
          <button key={state} onClick={() => setFilter(filter === state ? "All" : state)}
            className={`border px-2 py-2 text-left ${filter === state ? "border-[#a85c22] bg-[#fff4e8]" : "border-[#d8d1c6] bg-white"}`}>
            <div className="text-[10px] text-[#766b5e]">{state}</div>
            <div className="mt-1 text-[19px] font-semibold tabular-nums text-[#443c33]">{counts[state]}</div>
          </button>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2 border border-[#d5cbbb] bg-[#eee8dd] p-2">
        <label className="flex items-center gap-1 text-[11px] text-[#655541]"><Filter className="size-3.5" /> Filter</label>
        <select value={filter} onChange={(event) => setFilter(event.target.value as "All" | RoomState)} className="h-8 border border-[#c9bba7] bg-white px-2 text-[11px] text-[#51483d]">
          <option value="All">All room statuses</option>
          {(["Vacant Clean", "Vacant Dirty", "Occupied", "Reserved", "Out of Order", "Out of Service"] as RoomState[]).map((state) => <option key={state}>{state}</option>)}
        </select>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find room ID…" className="h-8 min-w-0 flex-1 border border-[#c9bba7] bg-white px-2 text-[11px] outline-none focus:border-[#a85c22]" />
        <span className="text-[10px] text-[#766b5e]">{visibleRooms.length} / 40 rooms</span>
      </div>

      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[12px] font-bold text-[#51483d]">ROOM INVENTORY</h2>
        <span className="text-[10px] text-[#817667]">Select a room to change its demo status</span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-8">
        {visibleRooms.map((room) => (
          <button key={room.id} onClick={() => setSelected(room.number)}
            className={`min-h-[82px] border p-2 text-left shadow-[inset_0_1px_0_white] transition hover:brightness-[0.98] ${stateStyles[room.state]}`}>
            <div className="flex items-center justify-between gap-1">
              <span className="text-[14px] font-bold tabular-nums">{room.number}</span>
              {room.state === "Vacant Clean" ? <CheckCircle2 className="size-3.5" /> : <CircleAlert className="size-3.5" />}
            </div>
            <div className="mt-2 text-[10px] font-semibold">{room.state}</div>
            <div className="mt-0.5 text-[9px] opacity-70">{room.type}</div>
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#d8d4cc] pt-3 text-[10px] text-[#766b5e]">
        <span className="flex items-center gap-1"><BedDouble className="size-3.5" /> Total rooms: 40</span>
        <span className="flex items-center gap-1"><Activity className="size-3.5" /> Clean and ready: {counts["Vacant Clean"]}</span>
        <span>Demo-only status changes · Not connected to live room/folio records</span>
      </div>

      {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" role="dialog" aria-modal="true" aria-label={`Change status for ${selected}`}>
        <div className="w-full max-w-sm border border-[#b9aa96] bg-[#f8f5ef] shadow-xl">
          <div className="border-b border-[#c9bba7] bg-[#e9e2d6] px-4 py-3 text-[12px] font-bold text-[#51483d]">ROOM STATUS · {selected}</div>
          <div className="grid gap-2 p-4">
            <p className="text-[11px] text-[#766b5e]">Choose a temporary demo status. This does not post a housekeeping authorization or change a live reservation.</p>
            {(["Vacant Clean", "Vacant Dirty", "Occupied", "Reserved", "Out of Order", "Out of Service"] as RoomState[]).map((state) => (
              <button key={state} onClick={() => updateSelected(state)} className={`border px-3 py-2 text-left text-[11px] font-semibold ${stateStyles[state]}`}>{state}</button>
            ))}
            <button onClick={() => setSelected(null)} className="mt-1 border border-[#c9bba7] bg-white px-3 py-2 text-[11px] text-[#5d5143]">Cancel</button>
          </div>
        </div>
      </div>}

      {showReset && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" role="dialog" aria-modal="true" aria-label="Reset room demo">
        <div className="w-full max-w-sm border border-[#b9aa96] bg-[#f8f5ef] shadow-xl">
          <div className="border-b border-[#c9bba7] bg-[#e9e2d6] px-4 py-3 text-[12px] font-bold text-[#51483d]">RESET ROOM DEMO</div>
          <div className="p-4">
            <p className="text-[11px] leading-5 text-[#766b5e]">This resets only the 40 temporary room cards on this screen to Vacant Clean. It does not modify any database or production records.</p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setShowReset(false)} className="border border-[#c9bba7] bg-white px-3 py-2 text-[11px]">Cancel</button>
              <button onClick={() => { setRooms(initialRooms); setFilter("All"); setQuery(""); setShowReset(false); }} className="border border-[#a85c22] bg-[#a85c22] px-3 py-2 text-[11px] font-semibold text-white">Reset to clean</button>
            </div>
          </div>
        </div>
      </div>}
    </section>
  );
}
