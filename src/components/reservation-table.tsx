import { Link } from "@tanstack/react-router";
import { Users } from "lucide-react";
import type { ReservationView } from "@/lib/demo/types";
import { formatDemoDate, formatDemoMoney } from "@/lib/format";
import { t } from "@/lib/messages";
import { ReservationStatusBadge } from "./status-badge";
import { EmptyState } from "./empty-state";

export function ReservationTable({ reservations, onClear }: { reservations: ReservationView[]; onClear?: () => void }) {
  if (reservations.length === 0) return <EmptyState {...(onClear ? { onClear } : {})} />;
  return (
    <div className="overflow-x-auto">
      <table className="data-table min-w-[850px]">
        <thead>
          <tr>
            <th>{t.common.guest}</th>
            <th>{t.reservations.confirmation}</th>
            <th>{t.common.room}</th>
            <th>{t.reservations.stay}</th>
            <th>{t.reservations.party}</th>
            <th>{t.common.source}</th>
            <th>{t.common.status}</th>
            <th className="text-right">{t.reservations.nightlyValue}</th>
          </tr>
        </thead>
        <tbody>
          {reservations.map((reservation) => (
            <tr key={reservation.id}>
              <td>
                <div className="font-medium text-foreground">{reservation.guest.name}</div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">{reservation.guest.segment} · {t.common.demo}</div>
              </td>
              <td className="numeric font-mono text-xs text-primary">{reservation.confirmationCode}</td>
              <td>
                {reservation.roomNumber ? (
                  <Link to="/front-office/room-chart" search={{ q: reservation.roomNumber }} className="font-semibold text-primary hover:underline">{reservation.roomNumber}</Link>
                ) : <span className="text-muted-foreground">{t.common.notAssigned}</span>}
              </td>
              <td className="numeric whitespace-nowrap">
                <div>{formatDemoDate(reservation.arrival, { year: undefined })}</div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">→ {formatDemoDate(reservation.departure, { year: undefined })}</div>
              </td>
              <td><span className="inline-flex items-center gap-1.5 text-muted-foreground"><Users className="size-3.5" />{reservation.adults + reservation.children}</span></td>
              <td className="whitespace-nowrap text-muted-foreground">{reservation.source}</td>
              <td><ReservationStatusBadge status={reservation.status} /></td>
              <td className="numeric text-right font-medium">{formatDemoMoney(reservation.nightlyRateMinor)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
