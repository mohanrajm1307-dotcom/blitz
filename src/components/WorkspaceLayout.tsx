import {
  Activity,
  Bell,
  Bot,
  Camera,
  ChevronRight,
  Compass,
  FileSpreadsheet,
  Globe,
  LayoutDashboard,
  Menu,
  Play,
  Route,
  ShieldAlert,
  Truck,
  X,
} from 'lucide-react';
import React, {useState} from 'react';
import {useDisastra} from '../context/DisastraContext';
import {PageId} from '../types/disaster';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{className?: string}>;
}

const WORKSPACE_NAV: NavItem[] = [
  {id: 'dashboard', label: 'Command Dashboard', icon: LayoutDashboard},
  {id: 'analysis', label: 'Image & Video Analysis', icon: Camera},
  {id: 'damage', label: 'AI Damage Assessment', icon: ShieldAlert},
  {id: 'map', label: 'Interactive GIS Map', icon: Globe},
  {id: 'agents', label: 'Agentic AI Control', icon: Bot},
  {id: 'resources', label: 'Resource Management', icon: Truck},
  {id: 'routes', label: 'Route Planning', icon: Route},
  {id: 'reports', label: 'Reports & Export', icon: FileSpreadsheet},
];

export function WorkspaceLayout({children}: {children: React.ReactNode}) {
  const {
    activePage,
    setActivePage,
    loadSampleDisasterScenario,
    notifications,
    clearNotifications,
    scenarioLoaded,
  } = useDisastra();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const activeItem =
    WORKSPACE_NAV.find((n) => n.id === activePage) ?? WORKSPACE_NAV[0];

  const handleNav = (id: PageId) => {
    setActivePage(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#071426] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0A1A30] border-r border-white/10 z-30">
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <button
            type="button"
            onClick={() => setActivePage('landing')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2585FF] rounded-md"
          >
            <div className="w-8 h-8 rounded-lg bg-[#2585FF] flex items-center justify-center text-white font-display font-bold text-sm">
              DA
            </div>
            <span className="font-display font-bold tracking-tight text-white text-base whitespace-nowrap">
              DISASTRA AI
            </span>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Workspace modules">
          {WORKSPACE_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#2585FF]/15 text-[#20D9E8] border border-[#2585FF]/35'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="rounded-lg bg-[#10243D] border border-white/10 p-3">
            <div className="text-xs font-semibold text-[#20D9E8]">
              Simulated Demo Mode
            </div>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Displaying synthetic aerial detections & GIS telemetry until a live model API is connected.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('landing')}
            className="w-full py-2 px-3 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 border border-white/10 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Back to Overview</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-[#0A1A30] border-r border-white/10 flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <span className="font-display font-bold text-white text-base">
                DISASTRA AI
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 text-slate-300 hover:text-white"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {WORKSPACE_NAV.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#2585FF]/15 text-[#20D9E8] border border-[#2585FF]/35'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Sticky Top Command Bar */}
        <header className="h-16 sticky top-0 z-20 bg-[#071426]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Operations</span>
                <span aria-hidden="true">/</span>
                <span className="text-[#20D9E8] font-medium truncate">
                  {activeItem.label}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-amber-300 font-medium whitespace-nowrap">
              <Activity className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Simulated Demo Data</span>
            </span>

            <button
              type="button"
              onClick={() => loadSampleDisasterScenario()}
              className="px-3.5 py-2 rounded-lg bg-[#2585FF] hover:bg-[#1e74e6] text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {scenarioLoaded
                  ? 'Reload Sample Scenario'
                  : 'Load Sample Disaster Scenario'}
              </span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="p-2 rounded-lg bg-[#10243D] border border-white/10 text-slate-200 hover:text-white hover:border-[#2585FF]/50 transition-colors relative cursor-pointer"
                aria-label="Toggle activity notifications"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#2585FF] text-[10px] font-mono font-bold text-white flex items-center justify-center tabular-nums">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-[#10243D] border border-white/15 shadow-2xl p-4 z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <span className="text-sm font-semibold text-white">
                      Operations Activity Log
                    </span>
                    <button
                      type="button"
                      onClick={clearNotifications}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-white/10 mt-1">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-400">
                        No recent alerts in this session.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="py-2.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-white">
                              {n.title}
                            </span>
                            <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                              {n.timestamp}
                            </span>
                          </div>
                          <p className="text-slate-300 mt-1 leading-relaxed">
                            {n.detail}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
