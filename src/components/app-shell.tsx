import { useEffect, useState } from "react";
import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { Bell, CalendarDays, ChevronDown, ChevronsLeft, ChevronsRight, CircleAlert, Menu, Search, X } from "lucide-react";
import { toast } from "sonner";
import type { AuthState } from "@/lib/auth";
import { BrandMark } from "./brand-mark";
import { GlobalSearch } from "./global-search";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { navigationItems } from "@/lib/navigation";
import { DEMO_BUSINESS_DATE, demoTasks } from "@/lib/demo/seed";
import { formatDemoDate } from "@/lib/format";
import { t } from "@/lib/messages";
import { cn } from "@/lib/utils";

export function AppShell({ auth }: { auth: AuthState }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  useEffect(() => {
    setCollapsed(window.localStorage.getItem("avenor:sidebar-collapsed") === "true");
    setPreferencesLoaded(true);
  }, []);

  useEffect(() => {
    if (preferencesLoaded) window.localStorage.setItem("avenor:sidebar-collapsed", String(collapsed));
  }, [collapsed, preferencesLoaded]);

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  async function signOut() {
    try {
      await auth.logout();
      await navigate({ to: "/login" });
    } catch {
      toast.error("Sign-out could not be completed. Please try again.");
    }
  }

  const displayName = auth.user?.displayName ?? t.shell.staffUser;
  const initials = displayName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const role = auth.hasRole("admin") ? t.shell.administrator : auth.user?.roles[0]?.replaceAll("_", " ") ?? t.common.noRole;

  return (
    <div className="min-h-screen bg-background">
      {mobileOpen ? <button aria-label={t.common.close} className="fixed inset-0 z-30 bg-foreground/40 lg:hidden" onClick={() => setMobileOpen(false)} /> : null}
      <aside data-print-hidden="true" className={cn("fixed inset-y-0 left-0 z-40 flex flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width,transform] duration-200", collapsed ? "lg:w-[72px]" : "lg:w-64", "w-64", mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0")}>
        <div className={cn("flex h-16 shrink-0 items-center border-b border-sidebar-border", collapsed ? "lg:justify-center lg:px-0" : "px-4", "justify-between px-4")}>
          <Link to="/dashboard" className="flex min-w-0 items-center gap-3" aria-label={`${t.brand.name} ${t.nav.dashboard}`}>
            <BrandMark />
            <span className={cn("min-w-0", collapsed && "lg:hidden")}>
              <span className="block text-[15px] font-semibold tracking-[-0.02em] text-sidebar-accent-foreground">{t.brand.name}</span>
              <span className="block text-[10px] tracking-[0.12em] text-sidebar-foreground uppercase">{t.brand.product}</span>
            </span>
          </Link>
          <Button variant="ghost" size="icon" className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground lg:hidden" onClick={() => setMobileOpen(false)} aria-label={t.common.close}><X /></Button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          <NavSection label={t.nav.overview} collapsed={collapsed}>
            {navigationItems.filter((item) => item.section === "overview").map((item) => <NavLink key={item.to} item={item} active={pathname === item.to} collapsed={collapsed} onNavigate={() => setMobileOpen(false)} />)}
          </NavSection>
          <NavSection label={t.nav.frontOffice} collapsed={collapsed}>
            {navigationItems.filter((item) => item.section === "frontOffice").map((item) => <NavLink key={item.to} item={item} active={pathname === item.to} collapsed={collapsed} onNavigate={() => setMobileOpen(false)} />)}
          </NavSection>
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <div className={cn("mb-3 rounded-md border border-sidebar-border bg-sidebar-accent/55 p-3", collapsed && "lg:flex lg:justify-center lg:p-2")} title={t.shell.suitePendingDetail}>
            <CircleAlert className="size-4 shrink-0 text-sidebar-primary" />
            <p className={cn("mt-2 text-[11px] leading-4 text-sidebar-foreground", collapsed && "lg:hidden")}>{t.shell.suitePending}</p>
          </div>
          <Button variant="ghost" className="hidden w-full justify-center text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground lg:flex" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? t.nav.expand : t.nav.collapse}>
            {collapsed ? <ChevronsRight /> : <><ChevronsLeft /><span>{t.nav.collapse}</span></>}
          </Button>
        </div>
      </aside>

      <div className={cn("min-h-screen transition-[padding] duration-200", collapsed ? "lg:pl-[72px]" : "lg:pl-64")}>
        <header data-print-hidden="true" className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-card px-4 sm:px-5">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label={t.nav.open}><Menu /></Button>
          <button onClick={() => setSearchOpen(true)} className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-md border bg-background px-3 text-left text-sm text-muted-foreground shadow-xs transition-colors hover:border-input hover:bg-muted/50 sm:max-w-md">
            <Search className="size-4 shrink-0" /><span className="truncate">{t.shell.globalSearch}</span><kbd className="ml-auto hidden rounded border bg-card px-1.5 py-0.5 text-[10px] md:inline">{t.shell.searchShortcut}</kbd>
          </button>
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <div className="mr-1 hidden items-center gap-2 border-r pr-4 xl:flex">
              <CalendarDays className="size-4 text-muted-foreground" />
              <div><p className="text-[10px] leading-3 text-muted-foreground">{t.common.businessDate} · {t.common.demo}</p><p className="numeric mt-1 text-xs font-medium">{formatDemoDate(DEMO_BUSINESS_DATE, { weekday: "short" })}</p></div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="relative" aria-label={t.shell.notifications}><Bell /><span className="numeric absolute top-0.5 right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground">{demoTasks.length}</span></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>{t.shell.notificationsTitle}</DropdownMenuLabel><DropdownMenuSeparator />
                {demoTasks.slice(0, 3).map((task) => <DropdownMenuItem key={task.id} className="items-start py-2.5"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-warning" /><span><span className="block text-xs font-medium">Room {task.roomNumber} · {task.title}</span><span className="mt-1 block text-[11px] text-muted-foreground">{task.dueTime} · {t.common.demo}</span></span></DropdownMenuItem>)}
                <DropdownMenuSeparator /><p className="px-2 py-1.5 text-[11px] leading-4 text-muted-foreground">{t.shell.notificationsEmpty}</p>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="ghost" className="h-10 gap-2 px-1.5 sm:px-2" aria-label={t.shell.userMenu}><span className="flex size-7 items-center justify-center rounded-md bg-primary text-[11px] font-semibold text-primary-foreground">{initials}</span><span className="hidden max-w-28 truncate text-xs font-medium md:block">{displayName}</span><ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel><span className="block truncate">{displayName}</span><span className="mt-1 block truncate text-xs font-normal text-muted-foreground">{auth.user?.email}</span><span className="mt-2 inline-flex rounded bg-accent px-1.5 py-0.5 text-[10px] font-medium text-accent-foreground capitalize">{role}</span></DropdownMenuLabel>
                <DropdownMenuSeparator /><DropdownMenuItem onSelect={() => void signOut()}>{t.common.signOut}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <div data-print-hidden="true" className="flex items-center gap-2 border-b border-warning/20 bg-warning-soft px-4 py-1.5 text-[11px] text-warning-foreground sm:px-6">
          <span className="rounded border border-warning/30 px-1 py-px text-[9px] font-bold tracking-[0.1em]">{t.common.demo}</span><span>{t.common.demoNotice}</span>
        </div>
        <main className="page-enter mx-auto w-full max-w-[1680px] p-4 sm:p-5 lg:p-6"><Outlet /></main>
      </div>
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}

type NavigationItem = (typeof navigationItems)[number];

function NavSection({ label, collapsed, children }: { label: string; collapsed: boolean; children: React.ReactNode }) {
  return <section className="mb-5"><h2 className={cn("mb-2 px-3 text-[10px] font-semibold tracking-[0.13em] text-sidebar-foreground/70 uppercase", collapsed && "lg:hidden")}>{label}</h2>{collapsed ? <div className="mb-2 hidden h-px bg-sidebar-border lg:block" /> : null}<div className="space-y-1">{children}</div></section>;
}

function NavLink({ item, active, collapsed, onNavigate }: { item: NavigationItem; active: boolean; collapsed: boolean; onNavigate: () => void }) {
  return <Link to={item.to} onClick={onNavigate} title={collapsed ? item.label : undefined} aria-current={active ? "page" : undefined} className={cn("relative flex h-10 items-center gap-3 rounded-md px-3 text-[13px] font-medium transition-colors", active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/65 hover:text-sidebar-accent-foreground", collapsed && "lg:justify-center lg:px-0")}>
    {active ? <span className="absolute left-0 h-5 w-0.5 rounded-full bg-sidebar-primary" /> : null}<item.icon className="size-[17px] shrink-0" strokeWidth={1.8} /><span className={cn(collapsed && "lg:hidden")}>{item.label}</span>
  </Link>;
}
