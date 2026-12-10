import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Loader2,
  LogOut,
  Menu,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useMedFlow } from '../context/MedFlowContext';

export default function Navbar({ title, subtitle, onMenuClick }) {
  const {
    staffUser,
    logout,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    backendHealth,
    checkBackendHealth,
  } = useMedFlow();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onMenuClick}
            className="p-2 rounded-lg text-[#0f2544] hover:bg-slate-100 lg:hidden cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-[#0f2544] truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-slate-500 truncate hidden sm:block">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Backend API Connection Status */}
          {backendHealth.status === 'loading' && (
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0f2544]" />
              Checking API...
            </span>
          )}
          {backendHealth.status === 'connected' && (
            <button
              type="button"
              onClick={checkBackendHealth}
              title={`Connected to ${backendHealth.data?.service || 'backend'} (click to recheck)`}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
            >
              <Wifi className="w-3.5 h-3.5 text-emerald-600" />
              <span>API Connected</span>
            </button>
          )}
          {backendHealth.status === 'error' && (
            <button
              type="button"
              onClick={checkBackendHealth}
              title={backendHealth.error || 'Backend unreachable — click to retry'}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <WifiOff className="w-3.5 h-3.5 text-rose-600" />
              <span>API Offline • Retry</span>
              <RefreshCw className="w-3 h-3" />
            </button>
          )}

          <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-800 border border-teal-200">
            <ShieldAlert className="w-3.5 h-3.5 text-teal-600" />
            Synthetic Demo Data
          </span>

          <Link
            to="/ai-coordination"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0f2544] hover:bg-[#16355f] text-white text-xs font-medium transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-300" />
            <span>AI Panel</span>
          </Link>

          {/* Notification Bell + Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative p-2 rounded-lg border border-slate-200 text-[#0f2544] hover:bg-slate-50 transition-colors cursor-pointer"
              aria-label="Toggle patient activity notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-teal-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setNotifOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-lg z-30 overflow-hidden">
                  <div className="px-4 py-3 bg-[#0f2544] text-white flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">
                        Activity & Notifications
                      </p>
                      <p className="text-[11px] text-teal-300">
                        {unreadCount} unread coordination alert(s)
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-[11px] text-teal-300 hover:text-white cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.slice(0, 4).map((notif) => (
                      <button
                        key={notif.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(notif.id);
                          setNotifOpen(false);
                          navigate(notif.targetRoute);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                          notif.unread ? 'bg-teal-50/40' : 'bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-700">
                            {notif.category}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {notif.timestamp}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-semibold text-[#0f2544]">
                          {notif.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 line-clamp-2">
                          {notif.detail}
                        </p>
                      </button>
                    ))}
                  </div>

                  <Link
                    to="/notifications"
                    onClick={() => setNotifOpen(false)}
                    className="block text-center py-2.5 text-xs font-semibold text-[#0f2544] bg-slate-50 hover:bg-slate-100 border-t border-slate-200"
                  >
                    View all activity & alerts →
                  </Link>
                </div>
              </>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-[#0f2544] text-teal-300 text-xs font-bold flex items-center justify-center border border-teal-500/30">
              {staffUser.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div className="text-left leading-tight">
              <p className="text-xs font-semibold text-[#0f2544]">
                {staffUser.name}
              </p>
              <p className="text-[11px] text-slate-500">{staffUser.role}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-[#0f2544] transition-colors cursor-pointer"
            title="Switch to staff login"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
