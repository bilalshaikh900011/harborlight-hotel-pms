import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BedDouble, CalendarCheck, DoorOpen, LogIn } from "lucide-react";
import { createPageHead } from "@/lib/page-head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/front-office/registration/")({
  head: () => createPageHead("Registrations | Global Palace Hotels & Banquets", "Front Office registration operations."),
  component: RegistrationHome,
});

const modes = [
  { id: "express", label: "Express Check-in", icon: LogIn, note: "For an arriving guest where the express check-in process is selected." },
  { id: "reservation", label: "Reservation Check-in", icon: CalendarCheck, note: "For locating an existing reservation and starting its check-in process." },
  { id: "walkin", label: "Walk-ins", icon: DoorOpen, note: "For a guest arriving without an existing reservation." },
  { id: "special", label: "Special Rooms Checkin", icon: BedDouble, note: "For the separate special-room check-in operation shown in the Front Office menu." },
] as const;

function RegistrationHome() {
  const [mode, setMode] = useState<(typeof modes)[number]["id"]>("express");
  const selected = modes.find((item) => item.id === mode) ?? modes[0];
  const Icon = selected.icon;

  return (
    <section className="p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#d8d4cc] pb-2">
        <div>
          <h1 className="text-[15px] font-bold text-[#3d3933]">Registrations</h1>
          <p className="mt-0.5 text-[11px] text-[#80776b]">Front Office · Guest arrival operations</p>
        </div>
        <span className="border border-[#d6c6ad] bg-[#fffaf2] px-2 py-1 text-[10px] text-[#85623d]">TRAINING / REVIEW BUILD</span>
      </div>

      <div className="mb-3 border border-[#c9bba7] bg-[#eee8dd] p-2">
        <div className="mb-2 px-1 text-[11px] font-bold text-[#655541]">SELECT REGISTRATION OPERATION</div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {modes.map((item) => {
            const ModeIcon = item.icon;
            const active = item.id === mode;
            return (
              <button type="button" key={item.id} onClick={() => setMode(item.id)} aria-pressed={active}
                className={cn("flex min-h-12 items-center gap-2 border px-3 py-2 text-left text-[11px] font-semibold shadow-[inset_0_1px_0_white]",
                  active ? "border-[#b66b31] bg-white text-[#9b4f1e]" : "border-[#c9bca9] bg-[#f8f5ef] text-[#5d5143] hover:bg-white")}>
                <ModeIcon className="size-4 shrink-0" />{item.label}
              </button>
            );
          })}
        </div>
      </div>

      <section className="min-h-[300px] border border-[#c9c4ba] bg-white">
        <header className="flex min-h-10 items-center gap-2 border-b border-[#d8d3ca] bg-[#f0eee9] px-3 py-2">
          <Icon className="size-4 text-[#a85c22]" />
          <h2 className="text-[12px] font-bold text-[#51483d]">{selected.label}</h2>
        </header>
        <div className="flex min-h-[250px] flex-col items-center justify-center px-5 py-8 text-center">
          <div className="mb-3 flex size-12 items-center justify-center border border-[#dfd2bf] bg-[#f8f3ea] text-[#a85c22]">
            <Icon className="size-5" />
          </div>
          <h3 className="text-[13px] font-semibold text-[#4b4339]">{selected.label} work window</h3>
          <p className="mt-2 max-w-lg text-[11px] leading-5 text-[#817667]">{selected.note}</p>
          <div className="mt-5 max-w-xl border border-[#e2d8c8] bg-[#faf8f3] px-4 py-3 text-left text-[10px] leading-5 text-[#766b5e]">
            <strong className="text-[#665641]">Implementation boundary:</strong> This operation selector is working. The detailed IDS field layout, popup sequence, validation, and check-in posting are not enabled yet. They will be implemented against verified FortuneNext references rather than guessed. No guest, reservation, room occupancy, or billing data is created by this screen.
          </div>
        </div>
      </section>
    </section>
  );
}
