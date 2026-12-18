import { cn } from "@/lib/utils";
import type { ReservationStatus, RoomStatus } from "@/lib/demo/types";

const roomStyles: Record<RoomStatus, string> = {
  occupied_clean: "border-info/20 bg-info-soft text-info",
  occupied_dirty: "border-warning/25 bg-warning-soft text-warning-foreground",
  vacant_clean: "border-success/20 bg-success-soft text-success-foreground",
  vacant_dirty: "border-warning/25 bg-warning-soft text-warning-foreground",
  out_of_order: "border-destructive/20 bg-danger-soft text-destructive",
  out_of_service: "border-border bg-muted text-muted-foreground",
};

const roomLabels: Record<RoomStatus, string> = {
  occupied_clean: "Occupied · clean",
  occupied_dirty: "Occupied · dirty",
  vacant_clean: "Vacant · clean",
  vacant_dirty: "Vacant · dirty",
  out_of_order: "Out of order",
  out_of_service: "Out of service",
};

const reservationStyles: Record<ReservationStatus, string> = {
  confirmed: "border-info/20 bg-info-soft text-info",
  tentative: "border-warning/25 bg-warning-soft text-warning-foreground",
  checked_in: "border-success/20 bg-success-soft text-success-foreground",
  checked_out: "border-border bg-muted text-muted-foreground",
  cancelled: "border-destructive/20 bg-danger-soft text-destructive",
  no_show: "border-destructive/20 bg-danger-soft text-destructive",
};

const reservationLabels: Record<ReservationStatus, string> = {
  confirmed: "Confirmed",
  tentative: "Tentative",
  checked_in: "In-house",
  checked_out: "Checked out",
  cancelled: "Cancelled",
  no_show: "No-show",
};

export function RoomStatusBadge({ status, compact = false }: { status: RoomStatus; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium whitespace-nowrap", roomStyles[status])}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {compact ? roomLabels[status].split(" · ")[0] : roomLabels[status]}
    </span>
  );
}

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  return <span className={cn("inline-flex rounded-md border px-2 py-1 text-[11px] font-medium whitespace-nowrap", reservationStyles[status])}>{reservationLabels[status]}</span>;
}
