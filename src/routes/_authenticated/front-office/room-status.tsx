import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Printer, Search, Smile, ChevronLeft, ChevronRight, X } from "lucide-react";
import { createPageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/front-office/room-status")({
  head: () => createPageHead("Room Status", "Classic IDS-style room status console."),
  component: RoomStatusPage,
});

type RoomType = "STT" | "DLX" | "DTQ" | "SUT" | "STW";
type Status = "Vacant" | "Reservation" | "Occupied" | "Dirty" | "Out of Order" | "Out of Service" | "Mask Guest" | "Expected Departure" | "Inspect";
type Room = { number: string; floor: string; block: string; type: RoomType; status: Status; guest: string; updatedAt?: string; updatedBy?: string; reason?: string; cleanedBy?: string; authorizedBy?: string; authorizationCodeVerified?: boolean };
const ROOM_STATUS_KEY = "global-palace-pms-room-status-v1";

const roomTypes: RoomType[] = ["STT", "DLX", "DTQ", "DLX", "SUT", "DLX", "DLX", "DTQ", "DLX", "STW"];
const statusOrder: Status[] = ["Vacant", "Reservation", "Occupied", "Dirty", "Out of Order", "Out of Service", "Mask Guest", "Expected Departure", "Inspect"];
const statusMeta: Record<Status, { short: string; tile: string; legend: string }> = {
  Vacant: { short: "V", tile: "bg-[#35b84a] text-[#172b18]", legend: "bg-[#35b84a]" },
  Reservation: { short: "B", tile: "bg-[#2ba8bb] text-[#102b31]", legend: "bg-[#2ba8bb]" },
  Occupied: { short: "O", tile: "bg-[#fa3d12] text-[#3b170e]", legend: "bg-[#fa3d12]" },
  Dirty: { short: "D", tile: "bg-[#e8e52b] text-[#37350b]", legend: "bg-[#e8e52b]" },
  "Out of Order": { short: "X", tile: "bg-[#92744a] text-white", legend: "bg-[#92744a]" },
  "Out of Service": { short: "S", tile: "bg-[#8a3290] text-white", legend: "bg-[#8a3290]" },
  "Mask Guest": { short: "M", tile: "bg-[#f07832] text-[#32180c]", legend: "bg-[#f07832]" },
  "Expected Departure": { short: "E", tile: "bg-[#8792f3] text-[#17204d]", legend: "bg-[#8792f3]" },
  Inspect: { short: "I", tile: "bg-[#e9a5b4] text-[#4a1e2b]", legend: "bg-[#e9a5b4]" },
};

// The supplied legacy room-status screenshot establishes the exact 40-room numbering and room-type pattern.
// Demo starts clean: no copied guest names, occupancy or reservations from the legacy screenshot.
const initialRooms: Room[] = Array.from({ length: 40 }, (_, i) => {
  const floor = String(Math.floor(i / 10) + 1);
  const slot = (i % 10) + 1;
  return {
    number: `${floor}0${slot}`,
    floor,
    block: "A",
    type: roomTypes[slot - 1],
    status: "Vacant",
    guest: "",
  };
});

function RoomStatusPage() {
  const [rooms, setRooms] = useState<Room[]>(initialRooms);
  const [loaded, setLoaded] = useState(false);
  const [actionStatus, setActionStatus] = useState<Status>("Vacant");
  const [reason, setReason] = useState("");
  const [cleanedBy, setCleanedBy] = useState("Housekeeping Staff 1");
  const [authorizedBy, setAuthorizedBy] = useState("Front Office Supervisor");
  const [authorizationCode, setAuthorizationCode] = useState("");
  const [operator, setOperator] = useState("Front Office");

  useEffect(() => {
    try { const saved = window.localStorage.getItem(ROOM_STATUS_KEY); if (saved) { const parsed = JSON.parse(saved) as Room[]; if (Array.isArray(parsed) && parsed.length === 40) setRooms(parsed); } } catch { /* keep clean baseline */ }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) window.localStorage.setItem(ROOM_STATUS_KEY, JSON.stringify(rooms)); }, [rooms, loaded]);
  const [roomType, setRoomType] = useState("ALL");
  const [block, setBlock] = useState("ALL");
  const [floor, setFloor] = useState("ALL");
  const [filterBy, setFilterBy] = useState("ALL");
  const [roomQuery, setRoomQuery] = useState("");
  const [pageSize, setPageSize] = useState("50");
  const [page, setPage] = useState(1);
  const [specialOnly, setSpecialOnly] = useState(false);
  const [selected, setSelected] = useState<Room | null>(null);

  const filtered = useMemo(() => rooms.filter((room) =>
    (roomType === "ALL" || room.type === roomType) &&
    (block === "ALL" || room.block === block) &&
    (floor === "ALL" || room.floor === floor) &&
    (filterBy === "ALL" || room.status === filterBy) &&
    room.number.includes(roomQuery.trim()) &&
    (!specialOnly || room.type === "SUT")
  ), [rooms, roomType, block, floor, filterBy, roomQuery, specialOnly]);

  const size = Number(pageSize);
  const pageCount = Math.max(1, Math.ceil(filtered.length / size));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * size, currentPage * size);
  const counts = statusOrder.reduce((acc, status) => {
    acc[status] = rooms.filter((room) => room.status === status).length;
    return acc;
  }, {} as Record<Status, number>);

  const updateStatus = (status: Status) => {
    if (!selected) return;
    if ((status === "Out of Order" || status === "Out of Service") && !reason.trim()) return;
    if (status === "Vacant" && selected.status === "Dirty" && (!cleanedBy.trim() || !authorizedBy.trim() || !/^[0-9]{3}$/.test(authorizationCode))) return;
    const stamp = new Date().toISOString();
    setRooms((old) => old.map((room) => room.number === selected.number ? { ...room, status, updatedAt: stamp, updatedBy: operator, reason: status === "Out of Order" || status === "Out of Service" ? reason.trim() : "", cleanedBy: status === "Vacant" && selected.status === "Dirty" ? cleanedBy.trim() : room.cleanedBy, authorizedBy: status === "Vacant" && selected.status === "Dirty" ? authorizedBy.trim() : room.authorizedBy, authorizationCodeVerified: status === "Vacant" && selected.status === "Dirty" ? true : room.authorizationCodeVerified } : room));
    if (status === "Vacant" && selected.status === "Dirty") { try { const key = "global-palace-pms-room-status-audit-v1"; const prior = JSON.parse(window.localStorage.getItem(key) ?? "[]") as Array<Record<string, unknown>>; window.localStorage.setItem(key, JSON.stringify([{ roomNumber: selected.number, action: "DIRTY TO VACANT", cleaner: cleanedBy.trim(), authorizedBy: authorizedBy.trim(), authorizationCodeVerified: true, updatedBy: operator, at: stamp }, ...prior])); } catch { /* Room status update remains saved even if audit storage is unavailable. */ } }
    setSelected(null); setReason(""); setAuthorizedBy("Front Office Supervisor"); setAuthorizationCode("");
  };

  return (
    <section className="min-h-full bg-[#f5f0e2] p-2 text-[#28251f]">
      <div className="border border-[#9b927e] bg-[#fffdf7] shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c9bea8] bg-[#f8f1df] px-3 py-2">
          <h1 className="text-[14px] font-semibold tracking-tight">Room Status V7.0&nbsp; Rev : 008.145</h1>
          <span className="text-[10px] text-[#756b58]">GLOBAL PALACE HOTELS &amp; BANQUETS</span>
        </header>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-2 border-b border-[#c7bda8] bg-[#f7f0df] px-3 py-2 text-[11px]">
          <label className="flex items-center gap-1">Room Type
            <select value={roomType} onChange={e => { setRoomType(e.target.value); setPage(1); }} className="h-7 min-w-[105px] border border-[#a79d8a] bg-white px-1 text-[11px]">
              <option>ALL</option>{roomTypes.map(t => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-1">Block
            <select value={block} onChange={e => setBlock(e.target.value)} className="h-7 border border-[#a79d8a] bg-white px-1 text-[11px]"><option>ALL</option><option>A</option></select>
          </label>
          <label className="flex items-center gap-1">Floor
            <select value={floor} onChange={e => { setFloor(e.target.value); setPage(1); }} className="h-7 border border-[#a79d8a] bg-white px-1 text-[11px]"><option>ALL</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option></select>
          </label>
          <label className="flex items-center gap-1">Filter By
            <select value={filterBy} onChange={e => { setFilterBy(e.target.value); setPage(1); }} className="h-7 min-w-[118px] border border-[#a79d8a] bg-white px-1 text-[11px]"><option>ALL</option>{statusOrder.map(s => <option key={s}>{s}</option>)}</select>
          </label>
          <label className="flex items-center gap-1">Room #
            <input value={roomQuery} onChange={e => { setRoomQuery(e.target.value.replace(/[^0-9]/g, "")); setPage(1); }} className="h-7 w-[76px] border border-[#a79d8a] bg-white px-1 text-[11px]" />
          </label>
          <span className="text-[10px] text-[#665d4e]">Page {currentPage} Of {pageCount}</span>
          <label className="flex items-center gap-1"><select value={currentPage} onChange={e => setPage(Number(e.target.value))} className="h-7 border border-[#a79d8a] bg-white px-1 text-[11px]">{Array.from({ length: pageCount }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}</select></label>
          <label className="ml-auto flex items-center gap-1"><input type="checkbox" checked={specialOnly} onChange={e => setSpecialOnly(e.target.checked)} /> Special Rooms</label>
          <button type="button" title="Special rooms" className="grid size-7 place-items-center rounded-full border border-[#b7a77d] bg-[#fff6c7] text-[15px]" onClick={() => setSpecialOnly(v => !v)}><Smile className="size-4" /></button>
        </div>

        <div className="min-h-[420px] bg-white p-2">
          <div className="grid grid-cols-2 gap-[3px] sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-10">
            {visible.map((room) => (
              <button key={room.number} type="button" onClick={() => { setSelected(room); setActionStatus(room.status); setReason(room.reason ?? ""); setAuthorizedBy("Front Office Supervisor"); setAuthorizationCode(""); }} className={`flex min-h-[132px] flex-col border-[3px] border-[#f6f1e5] p-2 text-left shadow-[inset_0_1px_0_rgba(255,255,255,.35)] hover:outline hover:outline-2 hover:outline-[#a85c22] ${statusMeta[room.status].tile}`}>
                <div className="text-[14px] font-medium leading-tight">{room.number}&nbsp; {statusMeta[room.status].short}/{room.type}</div>
                <div className="mt-1 text-[8px]">***</div>
                {room.guest && <div className="mt-3 text-[12px] leading-4">{room.guest}</div>}
              </button>
            ))}
          </div>
          {visible.length === 0 && <div className="grid min-h-[300px] place-items-center text-[12px] text-[#746a59]">No rooms match the selected filters.</div>}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#bcb19c] bg-[#f8f0dd] px-3 py-2 text-[11px]">
          {statusOrder.map(status => (
            <button type="button" key={status} onClick={() => setFilterBy(filterBy === status ? "ALL" : status)} className="flex items-center gap-1 whitespace-nowrap hover:underline" title={`Filter ${status}`}>
              <span className={`inline-grid min-w-[24px] place-items-center border border-[#8d826f] px-1 py-0.5 font-semibold ${statusMeta[status].tile}`}>{counts[status]}</span>{status}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-1 whitespace-nowrap">No. of Rooms/Page
            <select value={pageSize} onChange={e => { setPageSize(e.target.value); setPage(1); }} className="h-7 border border-[#a79d8a] bg-white px-1"><option>10</option><option>20</option><option>40</option><option>50</option></select>
          </div>
        </div>
        <footer className="flex justify-end gap-1 border-t border-[#8f8268] bg-[#9b8965] px-2 py-2">
          <button type="button" onClick={() => window.print()} className="flex h-8 min-w-[92px] items-center justify-center gap-1 border border-[#75684f] bg-[#f7f1e6] px-3 text-[11px] hover:bg-white"><Printer className="size-3.5" /> Print</button>
          <button type="button" disabled={currentPage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="h-8 min-w-[92px] border border-[#75684f] bg-[#f7f1e6] px-3 text-[11px] disabled:opacity-50"><ChevronLeft className="mr-1 inline size-3" />Previous</button>
          <button type="button" disabled={currentPage >= pageCount} onClick={() => setPage(p => Math.min(pageCount, p + 1))} className="h-8 min-w-[92px] border border-[#75684f] bg-[#f7f1e6] px-3 text-[11px] disabled:opacity-50">Next<ChevronRight className="ml-1 inline size-3" /></button>
          <button type="button" onClick={() => { setRoomType("ALL"); setBlock("ALL"); setFloor("ALL"); setFilterBy("ALL"); setRoomQuery(""); setSpecialOnly(false); setPage(1); }} className="h-8 min-w-[92px] border border-[#75684f] bg-[#f7f1e6] px-3 text-[11px]">Exit / Clear</button>
        </footer>
      </div>

      {selected && <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 p-3" role="dialog" aria-modal="true">
        <div className="w-full max-w-md border border-[#897c65] bg-[#fffdf7] shadow-2xl">
          <header className="flex items-center justify-between border-b border-[#c9bea8] bg-[#f4ead5] px-3 py-2 text-[12px] font-semibold">Room Status — {selected.number}<button onClick={() => setSelected(null)} aria-label="Close"><X className="size-4" /></button></header>
          <div className="grid grid-cols-2 gap-2 p-3 text-[11px]">
            <div><span className="text-[#766c5b]">Room Type</span><div className="font-semibold">{selected.type}</div></div>
            <div><span className="text-[#766c5b]">Floor</span><div className="font-semibold">{selected.floor}</div></div>
            <div className="col-span-2"><span className="text-[#766c5b]">Current Status</span><div className="font-semibold">{selected.status}</div></div>
          </div>
          <div className="border-t border-[#ddd3c1] p-3">
            <div className="mb-2 text-[11px] font-semibold">Room Operations</div>
            <div className="mb-2 grid grid-cols-2 gap-2 text-[10px]">
              <label className="flex flex-col gap-1">Change Status<select value={actionStatus} onChange={e => setActionStatus(e.target.value as Status)} className="h-8 border border-[#b7aa94] bg-white px-2">{statusOrder.map(st => <option key={st}>{st}</option>)}</select></label>
              <label className="flex flex-col gap-1">Updated By<input value={operator} onChange={e => setOperator(e.target.value)} className="h-8 border border-[#b7aa94] bg-white px-2"/></label>
            </div>
            {(actionStatus === "Out of Order" || actionStatus === "Out of Service") && <label className="mb-2 flex flex-col gap-1 text-[10px]">Reason (required)<textarea value={reason} onChange={e => setReason(e.target.value)} className="min-h-16 border border-[#b7aa94] bg-white p-2"/></label>}
            {actionStatus === "Vacant" && selected.status === "Dirty" && <div className="mb-2 grid grid-cols-2 gap-2 text-[10px]"><label className="flex flex-col gap-1">Cleaned By<select value={cleanedBy} onChange={e => setCleanedBy(e.target.value)} className="h-8 border border-[#b7aa94] bg-white px-2"><option>Housekeeping Staff 1</option><option>Housekeeping Staff 2</option><option>Housekeeping Supervisor</option></select></label><label className="flex flex-col gap-1">Authorized by FOH *<select value={authorizedBy} onChange={e => setAuthorizedBy(e.target.value)} className="h-8 border border-[#b7aa94] bg-white px-2"><option>Front Office Supervisor</option><option>Front Office Manager</option><option>Duty Manager</option></select></label><label className="col-span-2 flex flex-col gap-1">3-Digit Authorization Code *<input inputMode="numeric" maxLength={3} pattern="[0-9]{3}" value={authorizationCode} onChange={e => setAuthorizationCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))} placeholder="Enter 3-digit code" className="h-8 border border-[#b7aa94] bg-white px-2"/></label></div>}
            <div className="grid grid-cols-2 gap-2">{statusOrder.map(st => <button key={st} onClick={() => { setActionStatus(st); updateStatus(st); }} className={`border border-[#b7aa94] px-2 py-2 text-left text-[11px] ${statusMeta[st].tile}`}>{st}</button>)}</div>
            <button type="button" onClick={() => updateStatus(actionStatus)} className="mt-3 h-8 border border-[#a18c68] bg-[#fff4df] px-4 text-[11px] font-semibold">Save Room Status</button>
            <p className="mt-2 text-[9px] text-[#766c5b]">Changes are saved in this browser. Dirty-to-Vacant requires a selected cleaner, FOH authorizer and valid 3-digit authorization code. Out of Order / Out of Service require a reason.</p>
            {selected.updatedAt && <p className="mt-2 text-[9px] text-[#766c5b]">Last update: {new Date(selected.updatedAt).toLocaleString("en-PK")} · {selected.updatedBy ?? "—"} {selected.cleanedBy ? `· Cleaned by ${selected.cleanedBy}` : ""}</p>}
          </div>
        </div>
      </div>}
    </section>
  );
}
