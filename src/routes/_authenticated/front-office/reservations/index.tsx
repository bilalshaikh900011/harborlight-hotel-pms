import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, useRouteContext } from "@tanstack/react-router";
import { CalendarDays, Check, FileText, Pencil, Plus, Search, XCircle, LogIn, LogOut, ScrollText } from "lucide-react";
import { createPageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_authenticated/front-office/reservations/")({
  head: () => createPageHead("Room Booking", "Front Office reservation entry, amendment and cancellation."),
  component: ReservationsPage,
});

type Billing = "Self Payment" | "RO PTC" | "BTC All" | "RM BTC";
type BookingStatus = "Confirmed" | "Cancelled" | "Checked-in" | "Checked-out" | "No-show";
type AuditEvent = { id: string; reservationId: string; action: string; actor: string; actorId?: string | null; at: string; detail: string };
type Reservation = {
  id: string; createdAt: string; guestName: string; mobile: string; cnic?: string; email: string;
  arrival: string; departure: string; roomType: string; adults: number; children: number;
  rateCode: string; singleRate: number; doubleRate: number; tripleRate?: number; quadrupleRate?: number; meals: string[];
  company: string; billing: Billing; remarks: string; status: BookingStatus;
  roomNumber?: string; checkedInAt?: string; checkedOutAt?: string; walkIn?: boolean;
};
type Rate = { code: string; description: string; single: string; double: string; triple?: string; quadruple?: string };
const STORAGE_KEY = "global-palace-pms-reservations-v1";
const RATE_KEY = "global-palace-pms-rates-v1";
const AUDIT_KEY = "global-palace-pms-audit-v1";
const roomNumbers = Array.from({ length: 40 }, (_, i) => `${Math.floor(i / 10) + 1}${String((i % 10) + 1).padStart(2, "0")}`);
const roomTypes = ["DLX", "STW", "DTQ", "STT", "SUT"];
const billingOptions: Billing[] = ["Self Payment", "RO PTC", "BTC All", "RM BTC"];
const blankRates: Rate[] = roomTypes.map(code => ({ code, description: "", single: "", double: "", triple: "", quadruple: "" }));
const localDateValue = (date: Date) => { const year = date.getFullYear(); const month = String(date.getMonth() + 1).padStart(2, "0"); const day = String(date.getDate()).padStart(2, "0"); return `${year}-${month}-${day}`; };
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return localDateValue(d); };
const newId = () => `GP-${today().replaceAll("-", "").slice(2)}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

function ReservationsPage() {
  const { auth } = useRouteContext({ from: "/_authenticated" });
  const [records, setRecords] = useState<Reservation[]>([]);
  const [rates, setRates] = useState<Rate[]>(blankRates);
  const [audit, setAudit] = useState<AuditEvent[]>([]);
  const [assigning, setAssigning] = useState<Reservation | null>(null);
  const [assignmentOnly, setAssignmentOnly] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState("");
  const [showAudit, setShowAudit] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<"commands" | "list" | "form">("commands");
  const [dragging, setDragging] = useState(false);
  const [windowPosition, setWindowPosition] = useState({ x: 110, y: 54 });
  const dragStart = useRef({ x: 0, y: 0 });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [operationalView, setOperationalView] = useState<"ALL" | "ARRIVALS" | "DEPARTURES" | "IN_HOUSE">("ALL");
  const [dateFilter, setDateFilter] = useState(today());
  const [showRates, setShowRates] = useState(false);
  const [rateDraft, setRateDraft] = useState<Rate[]>(blankRates);
  const [form, setForm] = useState({
    guestName: "", mobile: "", cnic: "", email: "", arrival: today(), departure: tomorrow(),
    roomType: "DLX", adults: "1", children: "0", rateCode: "BAR",
    singleRate: "", doubleRate: "", tripleRate: "", quadrupleRate: "", meals: ["BF"] as string[], company: "",
    billing: "Self Payment" as Billing, remarks: "", walkIn: false,
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!dragging) return;
    const move = (event: PointerEvent) => setWindowPosition({ x: Math.max(0, Math.min(window.innerWidth - 320, event.clientX - dragStart.current.x)), y: Math.max(0, Math.min(window.innerHeight - 100, event.clientY - dragStart.current.y)) });
    const stop = () => setDragging(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); };
  }, [dragging]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      const savedRates = window.localStorage.getItem(RATE_KEY);
      const savedAudit = window.localStorage.getItem(AUDIT_KEY);
      if (saved) setRecords(JSON.parse(saved) as Reservation[]);
      if (savedRates) setRates(JSON.parse(savedRates) as Rate[]);
      if (savedAudit) setAudit(JSON.parse(savedAudit) as AuditEvent[]);
    } catch { setMessage("Saved browser data could not be read. Please check the browser storage."); }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records, loaded]);
  useEffect(() => {
    if (loaded) window.localStorage.setItem(RATE_KEY, JSON.stringify(rates));
  }, [rates, loaded]);
  useEffect(() => {
    if (loaded) window.localStorage.setItem(AUDIT_KEY, JSON.stringify(audit));
  }, [audit, loaded]);

  const filtered = useMemo(() => records.filter(r =>
    (statusFilter === "ALL" || r.status === statusFilter) &&
    (operationalView === "ALL" || (operationalView === "ARRIVALS" && r.status === "Confirmed" && r.arrival === dateFilter) || (operationalView === "DEPARTURES" && r.status === "Checked-in" && r.departure === dateFilter) || (operationalView === "IN_HOUSE" && r.status === "Checked-in")) &&
    [r.id, r.guestName, r.mobile, r.company].some(v => v.toLowerCase().includes(query.toLowerCase().trim()))
  ).sort((a,b) => b.createdAt.localeCompare(a.createdAt)), [records, query, statusFilter, operationalView, dateFilter]);

  const nights = Math.max(0, Math.round((new Date(form.departure + "T12:00:00").getTime() - new Date(form.arrival + "T12:00:00").getTime()) / 86400000));
  const editing = records.find(r => r.id === editingId);
  const occupiedRooms = records.filter(r => r.status === "Checked-in" && r.roomNumber).map(r => r.roomNumber as string);
  const availableRooms = roomNumbers.filter(room => {
    let physicalRoom: { number?: string; type?: string; status?: string } | undefined;
    try {
      const savedRooms = JSON.parse(window.localStorage.getItem("global-palace-pms-room-status-v1") ?? "[]") as Array<{ number?: string; type?: string; status?: string }>;
      physicalRoom = savedRooms.find(item => item.number === room);
    } catch { /* Use reservation overlap checks if room-status data is unreadable. */ }
    const statusAllowsUse = !physicalRoom || physicalRoom.status === "Vacant" || physicalRoom.status === "Reservation";
    const categoryMatches = !assigning || !physicalRoom || physicalRoom.type === assigning.roomType;
    const reservationAllowsUse = !assigning || !records.some(r =>
      r.id !== assigning.id && r.roomNumber === room && (r.status === "Checked-in" || r.status === "Confirmed") &&
      r.arrival < assigning.departure && assigning.arrival < r.departure
    );
    return statusAllowsUse && categoryMatches && reservationAllowsUse;
  });
  function setPhysicalRoomStatus(roomNumber: string | undefined, status: "Vacant" | "Reservation" | "Occupied" | "Dirty", guest = "") {
    if (!roomNumber) return;
    try {
      const key = "global-palace-pms-room-status-v1";
      const saved = JSON.parse(window.localStorage.getItem(key) ?? "[]") as Array<Record<string, unknown>>;
      if (!Array.isArray(saved) || saved.length !== 40) return;
      const updated = saved.map(room => room.number === roomNumber
        ? { ...room, status, guest, updatedAt: new Date().toISOString(), updatedBy: auth.user?.displayName || auth.user?.email || "Front Office" }
        : room);
      window.localStorage.setItem(key, JSON.stringify(updated));
    } catch { /* Reservation records remain intact if the room-status register is unavailable. */ }
  }

  function logEvent(reservationId: string, action: string, detail: string) {
    setAudit(old => [{ id: crypto.randomUUID(), reservationId, action, actor: auth.user?.displayName || auth.user?.email || "Staff user", actorId: auth.user?.id ?? null, at: new Date().toISOString(), detail }, ...old]);
  }

  function resetForm() {
    setForm({ guestName:"", mobile:"", cnic:"", email:"", arrival:today(), departure:tomorrow(), roomType:"DLX", adults:"1", children:"0", rateCode:"BAR", singleRate:"", doubleRate:"", tripleRate:"", quadrupleRate:"", meals:["BF"], company:"", billing:"Self Payment", remarks:"", walkIn:false });
    setEditingId(null); setMessage("");
  }
  function startNew() { resetForm(); setMode("form"); }
  function startWalkIn() { resetForm(); setForm(old => ({ ...old, walkIn: true, arrival: today(), departure: tomorrow() })); setMode("form"); }
  function startEdit(record: Reservation) {
    setEditingId(record.id);
    setForm({ guestName:record.guestName, mobile:record.mobile, cnic:record.cnic ?? "", email:record.email, arrival:record.arrival, departure:record.departure, roomType:record.roomType, adults:String(record.adults), children:String(record.children), rateCode:record.rateCode, singleRate:String(record.singleRate || ""), doubleRate:String(record.doubleRate || ""), tripleRate:String(record.tripleRate || ""), quadrupleRate:String(record.quadrupleRate || ""), meals:record.meals, company:record.company, billing:record.billing, remarks:record.remarks, walkIn: Boolean(record.walkIn) });
    setMode("form"); setMessage("");
  }
  function saveBooking() {
    if (!form.guestName.trim()) { setMessage("Guest Name is required."); return; }
    if (!form.arrival || !form.departure || form.departure <= form.arrival) { setMessage("Departure date must be after Arrival date."); return; }
    if (!Number.isInteger(Number(form.adults)) || Number(form.adults) < 1 || !Number.isInteger(Number(form.children)) || Number(form.children) < 0) { setMessage("Enter at least one adult and a valid non-negative number of children."); return; }
    if (![form.singleRate,form.doubleRate,form.tripleRate,form.quadrupleRate].every(v => v === "" || (Number.isFinite(Number(v)) && Number(v) >= 0))) { setMessage("Room rates must be valid non-negative PKR amounts."); return; }
    const item: Reservation = {
      id: editingId ?? newId(), createdAt: editing?.createdAt ?? new Date().toISOString(),
      guestName:form.guestName.trim(), mobile:form.mobile.trim(), cnic:form.cnic.trim(), email:form.email.trim(),
      arrival:form.arrival, departure:form.departure, roomType:form.roomType,
      adults:Number(form.adults), children:Number(form.children), rateCode:form.rateCode.trim() || "BAR",
      singleRate:Number(form.singleRate)||0, doubleRate:Number(form.doubleRate)||0, tripleRate:Number(form.tripleRate)||0, quadrupleRate:Number(form.quadrupleRate)||0, meals:form.meals,
      company:form.company.trim(), billing:form.billing, remarks:form.remarks.trim(), walkIn: form.walkIn,
      status: editing?.status ?? "Confirmed",
    };
    setRecords(old => editingId ? old.map(r => r.id === editingId ? item : r) : [item, ...old]);
    logEvent(item.id, editingId ? "AMEND" : form.walkIn ? "WALK-IN CREATED" : "RESERVATION CREATED", `${item.guestName} · ${item.arrival} to ${item.departure} · ${item.roomType} · ${item.adults} adult(s), ${item.children} child(ren)`);
    setMessage(editingId ? "Reservation amended successfully." : form.walkIn ? "Walk-in record created. Assign a room to complete check-in." : "Reservation saved successfully.");
    if (!editingId && form.walkIn) {
      const roomState = (() => { try { return JSON.parse(window.localStorage.getItem("global-palace-pms-room-status-v1") ?? "[]") as Array<{number:string;type:string;status:string}>; } catch { return []; } })();
      const walkInRoom = roomNumbers.find(room => {
        const physical = roomState.find(candidate => candidate.number === room);
        const categoryMatches = !physical || physical.type === item.roomType;
        const statusAllowsUse = !physical || physical.status === "Vacant" || physical.status === "Reservation";
        const noOverlap = !records.some(existing => existing.status !== "Cancelled" && existing.status !== "No-show" && existing.roomNumber === room && existing.arrival < item.departure && item.arrival < existing.departure);
        return categoryMatches && statusAllowsUse && noOverlap;
      }) ?? "";
      setAssigning(item); setSelectedRoom(walkInRoom);
    }
    setMode("list"); setEditingId(null);
  }
  function cancelBooking(record: Reservation) {
    if (record.status === "Cancelled") return;
    if (!window.confirm("Cancel reservation " + record.id + " for " + record.guestName + "?")) return;
    setRecords(old => old.map(r => r.id === record.id ? { ...r, status:"Cancelled" } : r));
    logEvent(record.id, "CANCEL", `${record.guestName} · ${record.arrival} to ${record.departure}`);
    setMessage("Reservation " + record.id + " cancelled.");
  }
  function beginAssignment(record: Reservation) {
    if (record.status !== "Confirmed") return;
    setAssignmentOnly(true); setAssigning(record); setSelectedRoom(record.roomNumber ?? availableRooms[0] ?? "");
  }
  function beginCheckIn(record: Reservation) {
    if (record.status !== "Confirmed") return;
    if (record.arrival > today()) { setMessage(`Check-in is not available before the arrival date (${record.arrival}). Amend the reservation or wait until arrival day.`); return; }
    if (record.departure <= today()) { setMessage("This reservation's departure date has passed. Amend the stay dates before check-in."); return; }
    setAssignmentOnly(false); setAssigning(record);
    setSelectedRoom(record.roomNumber ?? availableRooms[0] ?? "");
  }
  function confirmAssignment() {
    if (!assigning || !selectedRoom) { setMessage("Select an available room before saving assignment."); return; }
    if (!availableRooms.includes(selectedRoom)) { setMessage("That room is not available for the selected stay dates."); return; }
    setRecords(old => old.map(r => r.id === assigning.id ? { ...r, roomNumber: selectedRoom } : r));
    if (assigning.roomNumber && assigning.roomNumber !== selectedRoom) setPhysicalRoomStatus(assigning.roomNumber, "Vacant");
    setPhysicalRoomStatus(selectedRoom, "Reservation", assigning.guestName);
    logEvent(assigning.id, "ROOM ASSIGNED", assigning.guestName + " · Room " + selectedRoom + " · " + assigning.arrival + " to " + assigning.departure);
    setAssigning(null); setAssignmentOnly(false); setMessage("Room " + selectedRoom + " assigned to " + assigning.guestName + ".");
  }
  function removeRoomAssignment(record: Reservation) {
    if (!record.roomNumber || record.status === "Checked-in") return;
    if (!window.confirm("Remove room " + record.roomNumber + " from " + record.guestName + "?")) return;
    setRecords(old => old.map(r => r.id === record.id ? { ...r, roomNumber: undefined } : r));
    setPhysicalRoomStatus(record.roomNumber, "Vacant");
    logEvent(record.id, "ROOM UNASSIGNED", record.guestName + " · Room " + record.roomNumber);
    setMessage("Room assignment removed from " + record.id + ".");
  }
  function confirmCheckIn() {
    if (!assigning || !selectedRoom) { setMessage("Select an available room before check-in."); return; }
    if (!availableRooms.includes(selectedRoom)) { setMessage("That room is no longer available for these stay dates. Select another room."); return; }
    const at = new Date().toISOString();
    setRecords(old => old.map(r => r.id === assigning.id ? { ...r, status: "Checked-in", roomNumber: selectedRoom, checkedInAt: at } : r));
    setPhysicalRoomStatus(selectedRoom, "Occupied", assigning.guestName);
    logEvent(assigning.id, "CHECK-IN", `${assigning.guestName} · Room ${selectedRoom}`);
    setAssigning(null); setAssignmentOnly(false); setMessage(assigning.guestName + " checked in to " + selectedRoom + ".");
  }
  function checkOut(record: Reservation) {
    if (record.status !== "Checked-in") return;
    if (!window.confirm(`Confirm checkout for ${record.guestName} from room ${record.roomNumber ?? "—"}?`)) return;
    const at = new Date().toISOString();
    setRecords(old => old.map(r => r.id === record.id ? { ...r, status: "Checked-out", checkedOutAt: at } : r));
    setPhysicalRoomStatus(record.roomNumber, "Dirty", "");
    logEvent(record.id, "CHECK-OUT", `${record.guestName} · Room ${record.roomNumber ?? "—"}`);
    setMessage(`${record.guestName} checked out. Room ${record.roomNumber ?? ""} is now awaiting housekeeping status update.`);
  }
  function openRates() { setRateDraft(rates.map(r => ({...r}))); setShowRates(true); }
  function saveRates() { setRates(rateDraft); setShowRates(false); setMessage("Rate information saved."); }
  function selectRoomType(value: string) {
    const rate = rates.find(r => r.code === value);
    setForm(old => ({ ...old, roomType:value, singleRate:rate?.single ?? old.singleRate, doubleRate:rate?.double ?? old.doubleRate }));
  }

  useEffect(() => {
    const handleFrontOfficeCommand = (event: Event) => {
      const command = (event as CustomEvent<string>).detail ?? window.localStorage.getItem("global-pms-pending-front-office-command") ?? "";
      window.localStorage.removeItem("global-pms-pending-front-office-command");
      setMessage("");
      if (command === "Walk-ins") {
        startWalkIn();
      } else if (command === "Express Check-in") {
        setMode("list");
        setDateFilter(today());
        setOperationalView("ARRIVALS");
        setStatusFilter("ALL");
        setQuery("");
        setMessage("Express Check-in: select an expected arrival and use the Check-in action to complete room assignment and guest check-in.");
      } else if (command === "Guest Management") {
        setMode("list");
        setOperationalView("ALL");
        setStatusFilter("ALL");
        setQuery("");
        setMessage("Guest Management register opened. Search guests by name, booking number or mobile number.");
      }
    };
    window.addEventListener("global-pms-front-office-command", handleFrontOfficeCommand);
    const pending = window.localStorage.getItem("global-pms-pending-front-office-command");
    if (pending) handleFrontOfficeCommand(new CustomEvent("global-pms-front-office-command", { detail: pending }));
    return () => window.removeEventListener("global-pms-front-office-command", handleFrontOfficeCommand);
  }, []);

  function openReservationCommand(command: string) {
    setMessage("");
    if (command === "Room Booking") { startNew(); return; }
    if (command === "Amend Booking" || command === "Cancel Booking" || command === "Assign Guest Rooms") { setMode("list"); setQuery(""); return; }
    if (command === "Room Type Booking") { setMode("list"); setMessage("Room Type Booking view selected. Use Room Type Booking controls after opening the booking register."); return; }
    if (command === "Room Rack Console") { window.location.href = "/front-office/room-chart"; return; }
    setMode("list");
  }

  return (
    <section className="min-h-full bg-[#e7e5e1] p-2 text-[#252525]">
      <div className="border border-[#858581] bg-[#fffefa] shadow-sm">
        {mode !== "commands" && <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c5b79c] bg-[#ededeb] px-3 py-2">
          <div><h1 className="text-[15px] font-semibold">{mode === "form" ? (editingId ? "Amend Room Booking" : "Room Booking") : "Room Booking / Reservation Register"}</h1><p className="text-[10px] text-[#766a55]">GLOBAL PALACE HOTELS &amp; BANQUETS · FRONT OFFICE</p></div>
          <div className="flex flex-wrap gap-1">
            <button type="button" onClick={startNew} className="flex h-8 items-center gap-1 border border-[#a18c68] bg-[#fffdf7] px-3 text-[11px] hover:bg-[#fff4df]"><Plus className="size-3.5"/> New Booking</button>
            <button type="button" onClick={startWalkIn} className="flex h-8 items-center gap-1 border border-[#a18c68] bg-[#fffdf7] px-3 text-[11px] hover:bg-[#fff4df]"><LogIn className="size-3.5"/> Walk-in</button>
            <button type="button" onClick={()=>setShowAudit(true)} className="flex h-8 items-center gap-1 border border-[#a18c68] bg-[#fffdf7] px-3 text-[11px] hover:bg-[#fff4df]"><ScrollText className="size-3.5"/> Audit Trail</button>
            <button type="button" onClick={openRates} className="flex h-8 items-center gap-1 border border-[#a18c68] bg-[#fffdf7] px-3 text-[11px] hover:bg-[#fff4df]"><FileText className="size-3.5"/> Rate Information</button>
          </div>
        </header>}

        {mode === "commands" ? <div className="min-h-[520px] bg-[#f4f4f2] p-5"><div className="mb-3 border-b border-[#b9b9b5] bg-[#e7e7e4] px-3 py-2 text-[13px] font-semibold text-[#343434]">FRONT OFFICE  /  RESERVATIONS</div><div className="mx-auto max-w-[760px] border border-[#a9a9a5] bg-white shadow-sm"><div className="border-b border-[#b9b9b5] bg-[#f0f0ed] px-4 py-2 text-[13px] font-semibold">Reservations</div><div className="grid grid-cols-1 gap-0 sm:grid-cols-2">{["Room Booking","Amend Booking","Cancel Booking","Room Type Booking","Room Rack Console","Assign Guest Rooms","Retentions - Cancel / No Show","Close Room Inventory"].map((command,index)=><button key={command} type="button" onClick={()=>openReservationCommand(command)} className="flex min-h-[48px] items-center gap-3 border-b border-r border-[#e0e0dc] px-4 text-left text-[12px] text-[#303030] hover:bg-[#fff1dc] hover:text-[#9b5100]"><span className="grid size-6 place-items-center border border-[#c7c7c1] bg-[#f7f7f4] text-[11px] text-[#a45c08]">{index+1}</span>{command}</button>)}</div><div className="border-t border-[#d2d2cd] bg-[#f7f7f5] px-4 py-2 text-[10px] text-[#777]">Select a reservation function. Room inventory remains configured for Global Palace’s 40 physical rooms.</div></div></div> : mode === "list" ? <div className="p-3">
          <div className="mb-3 flex flex-wrap items-center gap-2 border-b border-[#ddd4c3] pb-2 text-[11px]">
            <label className="flex items-center gap-1"><Search className="size-3.5"/> Search <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Booking / Guest / Mobile / Company" className="h-7 w-[230px] border border-[#b9ad98] bg-white px-2"/></label>
            <label className="flex items-center gap-1">Status <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} className="h-7 border border-[#b9ad98] bg-white px-2"><option>ALL</option><option>Confirmed</option><option>Checked-in</option><option>Checked-out</option><option>Cancelled</option><option>No-show</option></select></label>
            <label className="flex items-center gap-1">Business Date <input type="date" value={dateFilter} onChange={e=>setDateFilter(e.target.value)} className="h-7 border border-[#b9ad98] bg-white px-2"/></label>
            <div className="flex flex-wrap gap-1"><button type="button" onClick={()=>{setOperationalView("ALL");setStatusFilter("ALL");}} className={`h-7 border px-2 ${operationalView==="ALL"?"border-[#a65e13] bg-[#f7e6c3]":"border-[#b9ad98] bg-white"}`}>All</button><button type="button" onClick={()=>{setOperationalView("ARRIVALS");setStatusFilter("ALL");}} className={`h-7 border px-2 ${operationalView==="ARRIVALS"?"border-[#a65e13] bg-[#f7e6c3]":"border-[#b9ad98] bg-white"}`}>Expected Arrivals</button><button type="button" onClick={()=>{setOperationalView("DEPARTURES");setStatusFilter("ALL");}} className={`h-7 border px-2 ${operationalView==="DEPARTURES"?"border-[#a65e13] bg-[#f7e6c3]":"border-[#b9ad98] bg-white"}`}>Expected Departures</button><button type="button" onClick={()=>{setOperationalView("IN_HOUSE");setStatusFilter("ALL");}} className={`h-7 border px-2 ${operationalView==="IN_HOUSE"?"border-[#a65e13] bg-[#f7e6c3]":"border-[#b9ad98] bg-white"}`}>In-house</button></div>
            <span className="ml-auto text-[#6e6250]">{filtered.length} record(s) · {records.filter(r=>r.status==="Checked-in").length} in-house</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-[11px]">
              <thead className="bg-[#eee6d7] text-[#4a4133]"><tr>{["Booking No.","Guest Name","Arrival","Departure","Room Type","Room","Pax","Billing","Status","Actions"].map(h=><th key={h} className="border border-[#d0c5b1] px-2 py-2 font-semibold">{h}</th>)}</tr></thead>
              <tbody>{filtered.map(r=><tr key={r.id} className="odd:bg-white even:bg-[#faf8f2] hover:bg-[#fff5e4]">
                <td className="border border-[#e0d8c9] px-2 py-2 font-semibold">{r.id}</td><td className="border border-[#e0d8c9] px-2 py-2">{r.guestName}<div className="text-[9px] text-[#837866]">{r.mobile}</div></td><td className="border border-[#e0d8c9] px-2 py-2">{r.arrival}</td><td className="border border-[#e0d8c9] px-2 py-2">{r.departure}</td><td className="border border-[#e0d8c9] px-2 py-2">{r.roomType}</td><td className="border border-[#e0d8c9] px-2 py-2 font-semibold">{r.roomNumber ?? "—"}</td><td className="border border-[#e0d8c9] px-2 py-2">{r.adults}A / {r.children}C</td><td className="border border-[#e0d8c9] px-2 py-2">{r.billing}</td><td className="border border-[#e0d8c9] px-2 py-2"><span className={r.status==="Confirmed"?"text-[#24733c]":r.status==="Checked-in"?"font-semibold text-[#176b9a]":r.status==="Checked-out"?"text-[#665b4b]":"text-[#a23c32]"}>{r.status}</span></td>
                <td className="border border-[#e0d8c9] px-2 py-1"><div className="flex gap-1"><button type="button" title="Amend Booking" disabled={r.status==="Cancelled"} onClick={()=>startEdit(r)} className="grid size-7 place-items-center border border-[#b9ad98] bg-white disabled:opacity-40"><Pencil className="size-3.5"/></button><button type="button" title="Cancel Booking" disabled={r.status!=="Confirmed"} onClick={()=>cancelBooking(r)} className="grid size-7 place-items-center border border-[#b9ad98] bg-white text-[#a43f31] disabled:opacity-40"><XCircle className="size-3.5"/></button>{r.status==="Confirmed" && <><button type="button" title="Assign Room" onClick={()=>beginAssignment(r)} className="grid size-7 place-items-center border border-[#b9ad98] bg-white text-[#8a641e]"><CalendarDays className="size-3.5"/></button><button type="button" title="Check-in" onClick={()=>beginCheckIn(r)} className="grid size-7 place-items-center border border-[#b9ad98] bg-white text-[#176b9a]"><LogIn className="size-3.5"/></button>{r.roomNumber && <button type="button" title="Remove Room Assignment" onClick={()=>removeRoomAssignment(r)} className="grid size-7 place-items-center border border-[#b9ad98] bg-white text-[#a43f31]"><XCircle className="size-3.5"/></button>}</>}{r.status==="Checked-in" && <button type="button" title="Check-out" onClick={()=>checkOut(r)} className="grid size-7 place-items-center border border-[#b9ad98] bg-white text-[#24733c]"><LogOut className="size-3.5"/></button>}</div></td>
              </tr>)}</tbody>
            </table>
            {filtered.length===0 && <div className="border border-t-0 border-[#e0d8c9] py-12 text-center text-[12px] text-[#776d5b]">No reservations found. Select New Booking to create the first reservation.</div>}
          </div>
          <div className="mt-3 border-t border-[#e2dacb] pt-2 text-[10px] text-[#7c705e]">Reservations are saved in this browser for the current demo user. Physical room assignment is a separate operation; creating a booking does not reserve a room number.</div>
        </div> : <div className="fixed inset-0 z-40 bg-black/35"><div className="absolute max-h-[92vh] w-[min(980px,calc(100vw-20px))] overflow-auto border border-[#777] bg-[#f4f4f2] shadow-2xl" style={{ left: windowPosition.x, top: windowPosition.y }}><header onPointerDown={(event)=>{if ((event.target as HTMLElement).closest("button")) return; dragStart.current={x:event.clientX-windowPosition.x,y:event.clientY-windowPosition.y};setDragging(true);}} className="flex touch-none cursor-move items-center justify-between border-b border-[#777] bg-[#e87500] px-3 py-2 text-[12px] font-semibold text-white"><span>GLOBAL PALACE  |  {editingId ? "AMEND BOOKING" : "ROOM BOOKING"}  — Drag window to move</span><button type="button" onClick={()=>{setMode("list");resetForm();}} aria-label="Close Room Booking" className="grid size-6 place-items-center border border-white/70 bg-[#d65f00] text-[16px] leading-none hover:bg-[#bd4d00]">×</button></header><div className="p-3">
          <div className="mb-3 flex items-center justify-between border-b border-[#ded5c5] pb-2"><div className="text-[12px] font-semibold">{form.walkIn ? "Walk-in Check-in Details" : "Reservation Details"} <span className="ml-2 text-[10px] font-normal text-[#786d5b]">Booking No: {editingId ?? "NEW"}</span></div><div className="flex gap-1"><button type="button" onClick={openRates} className="h-7 border border-[#a65e13] bg-[#f4e1c6] px-3 text-[10px] font-semibold text-[#7c460c]">Rate / Tariff</button><button type="button" onClick={()=>{setMode("list");resetForm();}} className="h-7 border border-[#b5a78f] bg-white px-3 text-[10px]">Booking Register</button></div></div>
          {form.walkIn && <div className="mb-3 border border-[#d9c69e] bg-[#fff7e7] px-3 py-2 text-[10px] text-[#755b2d]">Walk-in mode: saving this guest will immediately open room assignment and check-in.</div>}
          <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2 xl:grid-cols-3">
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Guest Name *<input autoFocus value={form.guestName} onChange={e=>setForm({...form,guestName:e.target.value})} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Mobile Number<input value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">CNIC Number<input value={form.cnic} onChange={e=>setForm({...form,cnic:e.target.value})} placeholder="XXXXX-XXXXXXX-X" className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Email Address<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Arrival Date<input type="date" value={form.arrival} onChange={e=>setForm({...form,arrival:e.target.value})} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Departure Date<input type="date" min={form.arrival} value={form.departure} onChange={e=>setForm({...form,departure:e.target.value})} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <div className="flex flex-col gap-1 text-[11px] font-semibold">No. of Nights<div className="flex h-8 items-center border border-[#d3c8b7] bg-[#f8f5ee] px-2 font-normal">{nights}</div></div>
            <div className="flex flex-col gap-1 text-[11px] font-semibold">Standard Check-in Time<div className="flex h-8 items-center border border-[#d3c8b7] bg-[#f8f5ee] px-2 font-normal">02:00 PM</div></div>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Room Type / Category<select value={form.roomType} onChange={e=>selectRoomType(e.target.value)} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal">{roomTypes.map(t=><option key={t} value={t}>{{DLX:"Deluxe King",STW:"Twin",DTQ:"Twin Queen",STT:"Triple",SUT:"Suite"}[t]}</option>)}</select></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Adults / Pax<input type="number" min="1" value={form.adults} onChange={e=>setForm({...form,adults:e.target.value})} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Children<input type="number" min="0" value={form.children} onChange={e=>setForm({...form,children:e.target.value})} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Rate Code<input value={form.rateCode} onChange={e=>setForm({...form,rateCode:e.target.value})} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Single Rate (PKR)<input type="number" min="0" value={form.singleRate} onChange={e=>setForm({...form,singleRate:e.target.value})} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Double Rate (PKR)<input type="number" min="0" value={form.doubleRate} onChange={e=>setForm({...form,doubleRate:e.target.value})} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Triple Rate (PKR)<input type="number" min="0" value={form.tripleRate} onChange={e=>setForm({...form,tripleRate:e.target.value})} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Quadruple Rate (PKR)<input type="number" min="0" value={form.quadrupleRate} onChange={e=>setForm({...form,quadrupleRate:e.target.value})} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Company Code<input value={form.company} onChange={e=>setForm({...form,company:e.target.value})} placeholder="Company code" className="h-8 border border-[#b6aa96] bg-white px-2 font-normal"/></label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold">Payment Arrangement<select value={form.billing} onChange={e=>setForm({...form,billing:e.target.value as Billing})} className="h-8 border border-[#b6aa96] bg-white px-2 font-normal">{billingOptions.map(b=><option key={b}>{b}</option>)}</select></label>
            <div className="flex flex-col gap-1 text-[11px] font-semibold">Meal Plan<div className="flex h-8 flex-wrap items-center gap-3 border border-[#d3c8b7] bg-white px-2 font-normal">{["BF","Lunch","Dinner"].map(m=><label key={m} className="flex items-center gap-1"><input type="checkbox" checked={form.meals.includes(m)} onChange={e=>setForm({...form,meals:e.target.checked?[...form.meals,m]:form.meals.filter(x=>x!==m)})}/>{m==="BF"?"Breakfast (Complimentary)":m}</label>)}</div></div>
            <label className="flex flex-col gap-1 text-[11px] font-semibold md:col-span-2 xl:col-span-3">Remarks / Special Instructions<textarea rows={2} value={form.remarks} onChange={e=>setForm({...form,remarks:e.target.value})} className="border border-[#b6aa96] bg-white px-2 py-1 font-normal"/></label>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#ddd4c3] pt-3">
            <button type="button" onClick={saveBooking} className="flex h-8 items-center gap-1 border border-[#a65e13] bg-[#e98b20] px-4 text-[11px] font-semibold text-white hover:bg-[#d77a10]"><Check className="size-3.5"/> {editingId?"Save Amendment":"Save Reservation"}</button>
            <button type="button" onClick={()=>{setMode("list");resetForm();}} className="h-8 border border-[#b5a78f] bg-white px-4 text-[11px]">Cancel</button>
            <span className="ml-auto text-[10px] text-[#786d5b]">Room number is assigned separately after reservation. All tariffs are in PKR.</span>
          </div>
        </div></div></div>}
        {message && <div role="status" className="border-t border-[#d8c8a8] bg-[#fff8e9] px-3 py-2 text-[11px] text-[#655333]">{message}</div>}
      </div>


      {assigning && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-3" role="dialog" aria-modal="true"><div className="w-full max-w-md border border-[#95866c] bg-[#fffefa] shadow-2xl"><header className="border-b border-[#c5b79c] bg-[#f5ead2] px-3 py-2 text-[13px] font-semibold">{assignmentOnly ? "Assign Guest Room" : "Room Assignment & Check-in"}</header><div className="space-y-3 p-4"><div className="text-[11px] text-[#625743]">Guest: <strong>{assigning.guestName}</strong> · Category: <strong>{assigning.roomType}</strong></div><div className="space-y-1.5"><div className="text-[11px] font-semibold">Available Rooms · {assigning.roomType}</div><div className="grid max-h-52 grid-cols-5 gap-1 overflow-y-auto border border-[#d8cfbd] bg-[#f7f1e5] p-2 sm:grid-cols-6">{availableRooms.map(room=><button key={room} type="button" onClick={()=>setSelectedRoom(room)} className={`min-h-10 border px-1 text-[11px] font-semibold ${selectedRoom===room?"border-[#a65e13] bg-[#e98b20] text-white":"border-[#b9ad98] bg-[#fffefa] text-[#4b4439] hover:bg-[#fff1d7]"}`}>{room}</button>)}</div><div className="flex items-center justify-between text-[9px] text-[#786d5b]"><span>{availableRooms.length} room(s) available for these dates</span><span>Selected: {selectedRoom || "—"}</span></div></div>{availableRooms.length===0 && <p className="text-[11px] text-[#a43f31]">No rooms are currently available for assignment.</p>}<p className="text-[10px] text-[#786d5b]">Room assignment is separate from booking. Check-in is a separate operation.</p><div className="flex justify-end gap-2"><button type="button" onClick={()=>setAssigning(null)} className="h-8 border border-[#b5a78f] bg-white px-3 text-[11px]">Cancel</button><button type="button" disabled={!selectedRoom} onClick={assignmentOnly ? confirmAssignment : confirmCheckIn} className="h-8 border border-[#a65e13] bg-[#e98b20] px-4 text-[11px] font-semibold text-white disabled:opacity-50">{assignmentOnly ? "Save Room Assignment" : "Confirm Check-in"}</button></div></div></div></div>}
      {showAudit && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-3" role="dialog" aria-modal="true"><div className="max-h-[85vh] w-full max-w-4xl overflow-auto border border-[#95866c] bg-[#fffefa] shadow-2xl"><header className="sticky top-0 flex items-center justify-between border-b border-[#c5b79c] bg-[#f5ead2] px-3 py-2 text-[13px] font-semibold">Reservation Audit Trail <button type="button" onClick={()=>setShowAudit(false)} aria-label="Close"><XCircle className="size-4"/></button></header><div className="overflow-x-auto p-3"><table className="w-full min-w-[650px] border-collapse text-left text-[11px]"><thead className="bg-[#eee6d7]"><tr>{["Date / Time (PKT)","Booking No.","Action","User / ID","Details"].map(h=><th key={h} className="border border-[#d0c5b1] px-2 py-2">{h}</th>)}</tr></thead><tbody>{audit.map(e=><tr key={e.id}><td className="border border-[#e0d8c9] px-2 py-2">{new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "medium" }).format(new Date(e.at))}</td><td className="border border-[#e0d8c9] px-2 py-2">{e.reservationId}</td><td className="border border-[#e0d8c9] px-2 py-2 font-semibold">{e.action}</td><td className="border border-[#e0d8c9] px-2 py-2">{e.actor}<div className="text-[9px] text-[#837866]">{e.actorId ?? "Legacy event"}</div></td><td className="border border-[#e0d8c9] px-2 py-2">{e.detail}</td></tr>)}</tbody></table>{audit.length===0 && <p className="py-8 text-center text-[11px] text-[#786d5b]">No audit events recorded yet.</p>}</div></div></div>}
      {showRates && <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 p-3" role="dialog" aria-modal="true"><div className="w-full max-w-2xl border border-[#95866c] bg-[#fffefa] shadow-2xl">
        <header className="flex items-center justify-between border-b border-[#c5b79c] bg-[#f5ead2] px-3 py-2 text-[13px] font-semibold">Rate Information <button type="button" onClick={()=>setShowRates(false)} aria-label="Close"><XCircle className="size-4"/></button></header>
        <div className="p-3"><p className="mb-2 text-[10px] text-[#786d5b]">Configure demo rates by room category in PKR. These values prefill the booking form and are not official hotel tariffs until confirmed.</p>
          <div className="overflow-x-auto"><table className="w-full min-w-[480px] border-collapse text-[11px]"><thead className="bg-[#eee6d7]"><tr>{["Room Type","Rate Description","Single (PKR)","Double (PKR)","Triple (PKR)","Quadruple (PKR)"].map(h=><th key={h} className="border border-[#d0c5b1] px-2 py-2 text-left">{h}</th>)}</tr></thead><tbody>{rateDraft.map((r,i)=><tr key={r.code}><td className="border border-[#e0d8c9] px-2 py-2 font-semibold">{r.code}</td><td className="border border-[#e0d8c9] p-1"><input value={r.description} onChange={e=>setRateDraft(old=>old.map((v,j)=>j===i?{...v,description:e.target.value}:v))} className="h-7 w-full border border-[#c5baa6] px-2"/></td><td className="border border-[#e0d8c9] p-1"><input type="number" value={r.single} onChange={e=>setRateDraft(old=>old.map((v,j)=>j===i?{...v,single:e.target.value}:v))} className="h-7 w-full border border-[#c5baa6] px-2"/></td><td className="border border-[#e0d8c9] p-1"><input type="number" value={r.double} onChange={e=>setRateDraft(old=>old.map((v,j)=>j===i?{...v,double:e.target.value}:v))} className="h-7 w-full border border-[#c5baa6] px-2"/></td><td className="border border-[#e0d8c9] p-1"><input type="number" value={r.triple ?? ""} onChange={e=>setRateDraft(old=>old.map((v,j)=>j===i?{...v,triple:e.target.value}:v))} className="h-7 w-full border border-[#c5baa6] px-2"/></td><td className="border border-[#e0d8c9] p-1"><input type="number" value={r.quadruple ?? ""} onChange={e=>setRateDraft(old=>old.map((v,j)=>j===i?{...v,quadruple:e.target.value}:v))} className="h-7 w-full border border-[#c5baa6] px-2"/></td></tr>)}</tbody></table></div>
          <div className="mt-3 flex justify-end gap-2"><button type="button" onClick={()=>setShowRates(false)} className="h-8 border border-[#b5a78f] bg-white px-3 text-[11px]">Close</button><button type="button" onClick={saveRates} className="h-8 border border-[#a65e13] bg-[#e98b20] px-4 text-[11px] font-semibold text-white">Save Rates</button></div>
        </div>
      </div></div>}
    </section>
  );
}
