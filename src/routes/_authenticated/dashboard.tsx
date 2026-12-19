import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, ArrowRight, BedDouble, CalendarCheck, CalendarClock, CalendarDays, ClipboardList, DoorOpen, LogIn, LogOut, Plus, Users } from "lucide-react";
import { MetricCard } from "@/components/metric-card";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { DEMO_BUSINESS_DATE, demoRooms } from "@/lib/demo/seed";
import { getDashboardMetrics, getRoomsWithStatus } from "@/lib/demo/selectors";
import { formatDemoDate, formatDemoMoney } from "@/lib/format";
import { createPageHead } from "@/lib/page-head";
import { t } from "@/lib/messages";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => createPageHead("Dashboard | Global Palace PMS", "Front desk overview for Global Palace Hotels & Banquets."),
  component: DashboardPage,
});

function DashboardPage() {
  const metrics = getDashboardMetrics();
  const rooms = getRoomsWithStatus();
  const statusRows = [
    { label: t.dashboard.occupied, value: metrics.occupied, className: "bg-primary" },
    { label: t.dashboard.vacant, value: metrics.vacant, className: "bg-emerald-500" },
    { label: t.dashboard.unavailable, value: metrics.unavailable, className: "bg-amber-500" },
  ];
  return (
    <main className="page-enter p-4 sm:p-6 xl:p-7">
      <PageHeader title={t.dashboard.title} subtitle={t.dashboard.subtitle} actions={
        <Button asChild><Link to="/front-office/reservations/new"><Plus className="mr-2 size-4" />{t.nav.createReservation}</Link></Button>
      } />
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-md border border-warning/30 bg-warning-soft px-3 py-2 text-xs text-warning-foreground">
        <span className="rounded border border-warning/40 px-1.5 py-0.5 text-[9px] font-bold tracking-wider">DEMO</span>
        <span>{t.common.demoNotice}</span>
        <span className="ml-auto font-medium">Business date · {formatDemoDate(DEMO_BUSINESS_DATE)}</span>
      </div>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label={t.dashboard.occupancy} value={`${metrics.occupancyPercent}%`} detail={`${metrics.occupied} of ${metrics.totalRooms} ${t.dashboard.physicalRooms}`} icon={Activity} emphasis />
        <MetricCard label={t.dashboard.arrivals} value={String(metrics.arrivals)} detail="Expected arrivals on business date" icon={LogIn} />
        <MetricCard label={t.dashboard.departures} value={String(metrics.departures)} detail="Expected departures on business date" icon={LogOut} />
        <MetricCard label={t.dashboard.inHouseGuests} value={String(metrics.inHouseGuests)} detail={`${metrics.inHouseRooms} occupied rooms`} icon={Users} />
        <MetricCard label={t.dashboard.dueIn} value={String(metrics.dueIn)} detail="Bookings awaiting arrival" icon={CalendarCheck} />
        <MetricCard label={t.dashboard.dueOut} value={String(metrics.dueOut)} detail="Guests due to depart" icon={CalendarClock} />
        <MetricCard label={t.dashboard.reservations} value={String(metrics.reservations)} detail="Confirmed and tentative bookings" icon={ClipboardList} />
        <MetricCard label={t.dashboard.roomRevenue} value={formatDemoMoney(metrics.roomRevenueMinor)} detail={t.dashboard.demoCurrency} icon={CalendarDays} />
      </section>

      <section className="mt-5 grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <article className="surface p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="text-sm font-semibold">{t.dashboard.occupancyMix}</h2><p className="mt-1 text-xs text-muted-foreground">{t.dashboard.occupancyMixHint}</p></div>
            <BedDouble className="size-4 text-muted-foreground" />
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,1fr)_190px] sm:items-center">
            <div className="space-y-4">
              {statusRows.map((row) => <div key={row.label}><div className="mb-1.5 flex justify-between text-xs"><span className="text-muted-foreground">{row.label}</span><span className="numeric font-semibold">{row.value}</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full ${row.className}`} style={{ width: `${metrics.totalRooms ? row.value / metrics.totalRooms * 100 : 0}%` }} /></div></div>)}
            </div>
            <div className="flex items-center justify-center">
              <div className="relative flex size-40 items-center justify-center rounded-full" style={{ background: `conic-gradient(var(--color-primary) 0% ${metrics.occupancyPercent}%, var(--color-muted) ${metrics.occupancyPercent}% 100%)` }}>
                <div className="flex size-32 flex-col items-center justify-center rounded-full bg-card"><strong className="numeric text-3xl tracking-tight">{metrics.occupancyPercent}%</strong><span className="mt-1 text-[10px] text-muted-foreground">Occupancy</span></div>
              </div>
            </div>
          </div>
          <div className="mt-5 border-t pt-3 text-[11px] text-muted-foreground">{demoRooms.length} physical demo rooms · all records are synthetic and editable in later workflows.</div>
        </article>
        <article className="surface p-4 sm:p-5">
          <div className="flex items-start justify-between"><div><h2 className="text-sm font-semibold">{t.dashboard.quickActions}</h2><p className="mt-1 text-xs text-muted-foreground">{t.dashboard.quickActionsHint}</p></div><DoorOpen className="size-4 text-muted-foreground" /></div>
          <div className="mt-4 grid gap-2">
            <Button asChild variant="outline" className="h-11 justify-between"><Link to="/front-office/room-chart"><span className="flex items-center gap-2"><BedDouble className="size-4" />Room Chart</span><ArrowRight className="size-4" /></Link></Button>
            <Button asChild variant="outline" className="h-11 justify-between"><Link to="/front-office/reservations"><span className="flex items-center gap-2"><ClipboardList className="size-4" />Reservations</span><ArrowRight className="size-4" /></Link></Button>
            <Button asChild variant="outline" className="h-11 justify-between"><Link to="/front-office/in-house"><span className="flex items-center gap-2"><Users className="size-4" />In-house</span><ArrowRight className="size-4" /></Link></Button>
            <Button asChild variant="outline" className="h-11 justify-between"><Link to="/front-office/reports"><span className="flex items-center gap-2"><Activity className="size-4" />Reports</span><ArrowRight className="size-4" /></Link></Button>
          </div>
        </article>
      </section>
      <section className="mt-4 surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-semibold">Operational readiness</h2><p className="mt-1 text-xs text-muted-foreground">Fresh review environment · zero operational records</p></div><span className="rounded border border-emerald-300 bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-800">CLEAN DEMO</span></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-md border bg-muted/20 p-3"><p className="text-xs text-muted-foreground">Physical inventory</p><p className="mt-1 text-lg font-semibold numeric">40 rooms</p><p className="text-[11px] text-muted-foreground">Synthetic editable room layout</p></div>
          <div className="rounded-md border bg-muted/20 p-3"><p className="text-xs text-muted-foreground">Reservations & guests</p><p className="mt-1 text-lg font-semibold numeric">0 records</p><p className="text-[11px] text-muted-foreground">No seeded stays or guest profiles</p></div>
          <div className="rounded-md border bg-muted/20 p-3"><p className="text-xs text-muted-foreground">Charges & payments</p><p className="mt-1 text-lg font-semibold numeric">0 entries</p><p className="text-[11px] text-muted-foreground">No opening folios or balances</p></div>
        </div>
      </section>
    </main>
  );
}
