import { NavLink } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BellRing,
  CalendarClock,
  CalendarCheck,
  ClipboardPlus,
  FolderHeart,
  Languages,
  LayoutDashboard,
  ListOrdered,
  LogIn,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useMedFlow } from '../context/MedFlowContext';

export default function Sidebar({ open, onClose }) {
  const { queue, notifications, coordinationBriefs } = useMedFlow();

  const activeQueueCount = queue.filter((q) => q.status !== 'Completed').length;
  const unreadNotifCount = notifications.filter((n) => n.unread).length;
  const pendingBriefsCount = coordinationBriefs.filter(
    (b) => !b.staffApproved
  ).length;

  const coreNav = [
    { to: '/dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
    { to: '/intake', label: 'Multilingual AI Intake', icon: Languages },
    { to: '/patients', label: 'Patient Management', icon: Users },
    { to: '/appointments', label: 'Appointments', icon: CalendarClock },
    {
      to: '/ai-coordination',
      label: 'AI Coordination',
      icon: Sparkles,
      badge: pendingBriefsCount || null,
    },
    {
      to: '/notifications',
      label: 'Activity & Alerts',
      icon: BellRing,
      badge: unreadNotifCount || null,
    },
  ];

  const opsNav = [
    { to: '/registration', label: 'Check-in Intake', icon: ClipboardPlus },
    {
      to: '/queue',
      label: 'Live Queue',
      icon: ListOrdered,
      badge: activeQueueCount || null,
    },
    { to: '/records', label: 'Document Packets', icon: FolderHeart },
    { to: '/follow-ups', label: 'Follow-ups', icon: CalendarCheck },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  ];

  const renderNavLink = ({ to, label, icon: Icon, badge }) => (
    <NavLink
      key={to}
      to={to}
      onClick={onClose}
      className={({ isActive }) =>
        `flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
          isActive
            ? 'bg-teal-500/15 text-teal-300 border border-teal-400/30 shadow-xs'
            : 'text-slate-300 hover:bg-white/8 hover:text-white border border-transparent'
        }`
      }
    >
      <div className="flex items-center gap-3 min-w-0">
        <Icon className="w-4 h-4 shrink-0" />
        <span className="truncate">{label}</span>
      </div>
      {badge ? (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-500 text-[#08172e] shrink-0">
          {badge}
        </span>
      ) : null}
    </NavLink>
  );

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-[#08172e]/50 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-68 bg-[#0f2544] text-white flex flex-col border-r border-[#16355f] transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-[#08172e] shadow-sm">
              <Activity className="w-5 h-5 stroke-[2.4]" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-white leading-tight">
                MedFlow AI
              </span>
              <span className="block text-[11px] font-medium text-teal-300">
                Care Coordination Suite
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3.5 space-y-5 overflow-y-auto">
          <div className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Workspace
            </p>
            {coreNav.map(renderNavLink)}
          </div>

          <div className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Hospital Operations
            </p>
            {opsNav.map(renderNavLink)}
          </div>

          <div className="pt-3 border-t border-white/10 space-y-1">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Account
            </p>
            {renderNavLink({
              to: '/login',
              label: 'Staff Login View',
              icon: LogIn,
            })}
          </div>
        </nav>

        {/* Safety Footer Card */}
        <div className="p-3.5 m-3.5 rounded-xl bg-[#16355f] border border-teal-400/25">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-200 leading-relaxed">
              <p className="font-semibold text-teal-300">
                Non-Diagnostic Platform
              </p>
              <p className="mt-0.5 text-[11px] text-slate-300">
                Coordinates workflows only. Does not diagnose or replace clinicians.
                Synthetic data only.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
