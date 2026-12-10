import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CalendarClock,
  CheckCircle2,
  ClipboardPlus,
  Clock,
  FileCheck2,
  Loader2,
  RefreshCw,
  Sparkles,
  Users,
  WifiOff,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMedFlow } from '../context/MedFlowContext';
import { DEPARTMENT_WAIT_DATA, HOURLY_FLOW_DATA } from '../data/syntheticData';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import ActivityFeed from '../components/ActivityFeed';

export default function DashboardPage() {
  const {
    staffUser,
    patients,
    queue,
    appointments,
    coordinationBriefs,
    notifications,
    markNotificationRead,
    toggleBriefApproval,
    backendHealth,
    moduleStates,
    refreshAllData,
  } = useMedFlow();

  const anyModuleLoading = Object.values(moduleStates).some((m) => m.loading);
  const firstModuleError = Object.values(moduleStates).find((m) => m.error)?.error;

  const activeQueue = queue.filter((q) => q.status !== 'Completed');
  const pendingBriefs = coordinationBriefs.filter((b) => !b.staffApproved);
  const confirmedAppointments = appointments.filter(
    (a) => a.status === 'Confirmed' || a.status === 'Pending'
  );
  const unreadNotifs = notifications.filter((n) => n.unread).length;

  const avgWait = activeQueue.length
    ? Math.round(
        activeQueue.reduce((sum, item) => sum + item.estimatedWaitMin, 0) /
          activeQueue.length
      )
    : 0;

  const queueColumns = [
    {
      key: 'token',
      header: 'Token',
      render: (row) => (
        <span className="font-bold text-[#0f2544]">{row.token}</span>
      ),
    },
    {
      key: 'patientName',
      header: 'Synthetic Patient',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#0f2544]">{row.patientName}</p>
          <p className="text-xs text-slate-500">{row.patientId}</p>
        </div>
      ),
    },
    { key: 'department', header: 'Department' },
    {
      key: 'priority',
      header: 'Tier',
      render: (row) => <StatusBadge label={row.priority} />,
    },
    {
      key: 'estimatedWaitMin',
      header: 'Est. Wait',
      render: (row) =>
        row.status === 'Completed' ? 'Done' : `${row.estimatedWaitMin} min`,
    },
    {
      key: 'status',
      header: 'Stage',
      render: (row) => <StatusBadge label={row.status} />,
    },
  ];

  const featuredBrief = pendingBriefs[0] || coordinationBriefs[0];

  return (
    <div className="space-y-6">
      {/* Compact Backend Health Status Strip */}
      <div
        className={`rounded-xl border px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 ${
          backendHealth.status === 'connected'
            ? 'bg-white border-teal-200 text-slate-700'
            : backendHealth.status === 'error'
            ? 'bg-rose-50/80 border-rose-200 text-rose-800'
            : 'bg-white border-slate-200 text-slate-600'
        }`}
      >
        <div className="flex items-center gap-2">
          {backendHealth.status === 'loading' && (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#0f2544] shrink-0" />
              <span>Checking backend connection...</span>
            </>
          )}
          {backendHealth.status === 'connected' && (
            <>
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
              <span>
                <span className="font-semibold text-[#0f2544]">
                  Backend Connected:
                </span>{' '}
                {backendHealth.data?.message || 'MedFlow AI backend is running.'}{' '}
                {backendHealth.lastChecked && (
                  <span className="text-slate-400">
                    (Checked {backendHealth.lastChecked})
                  </span>
                )}
              </span>
            </>
          )}
          {backendHealth.status === 'error' && (
            <>
              <WifiOff className="w-4 h-4 text-rose-600 shrink-0" />
              <span>
                <span className="font-semibold">Backend Connection Error:</span>{' '}
                {backendHealth.error}
              </span>
            </>
          )}
          {backendHealth.status === 'connected' && firstModuleError && (
            <span className="text-amber-700 font-medium">
              • Sync warning: {firstModuleError}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={refreshAllData}
          disabled={backendHealth.status === 'loading' || anyModuleLoading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[#0f2544] font-semibold transition-colors disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw
            className={`w-3 h-3 ${
              backendHealth.status === 'loading' || anyModuleLoading
                ? 'animate-spin'
                : ''
            }`}
          />
          <span>{backendHealth.status === 'error' ? 'Retry' : 'Refresh'}</span>
        </button>
      </div>

      {/* Navy Hero Overview Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-[#08172e] via-[#0f2544] to-[#133b5c] text-white p-6 shadow-sm border border-[#16355f]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-400/15 text-teal-300 border border-teal-400/30">
              Hospital Operations Command • Synthetic Demo
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              Welcome back, {staffUser.name}
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              {activeQueue.length} synthetic patients in active coordination queues,{' '}
              {confirmedAppointments.length} upcoming desk appointments, and{' '}
              {pendingBriefs.length} AI-organized packet(s) awaiting staff review.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/registration"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-[#08172e] text-xs sm:text-sm font-semibold transition-colors"
            >
              <ClipboardPlus className="w-4 h-4" />
              New Check-in
            </Link>
            <Link
              to="/appointments"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs sm:text-sm font-medium transition-colors"
            >
              <CalendarClock className="w-4 h-4 text-teal-300" />
              Schedule Slot
            </Link>
            <Link
              to="/ai-coordination"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs sm:text-sm font-medium transition-colors"
            >
              <Sparkles className="w-4 h-4 text-teal-300" />
              AI Coordination
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Synthetic Patients"
          value={patients.length}
          trend="+14%"
          subtitle="registered across 6 desks"
          icon={Users}
          accent="navy"
        />
        <StatCard
          title="Active Queue & Avg Wait"
          value={`${activeQueue.length} (${avgWait}m)`}
          trend="On Track"
          subtitle="lobby & intake coordination"
          icon={Clock}
          accent="teal"
        />
        <StatCard
          title="Upcoming Appointments"
          value={confirmedAppointments.length}
          subtitle="confirmed & pending desk slots"
          icon={CalendarClock}
          accent="navy"
        />
        <StatCard
          title="AI Briefs Pending Review"
          value={pendingBriefs.length}
          subtitle="requires authorized staff sign-off"
          icon={FileCheck2}
          accent="teal"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#0f2544]">
                Hourly Check-in Throughput
              </h3>
              <p className="text-xs text-slate-500">
                Arrivals vs. completed desk coordinations
              </p>
            </div>
            <Link
              to="/analytics"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Full analytics →
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={HOURLY_FLOW_DATA}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="navyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f2544" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0f2544" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="checkIns"
                  name="Check-ins"
                  stroke="#0f2544"
                  strokeWidth={2}
                  fill="url(#navyGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#0d9488"
                  strokeWidth={2}
                  fill="url(#tealGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#0f2544]">
                Wait Time by Department Desk
              </h3>
              <p className="text-xs text-slate-500">
                Average coordination wait (minutes)
              </p>
            </div>
            <Link
              to="/queue"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Manage queue →
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={DEPARTMENT_WAIT_DATA}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="department"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar
                  dataKey="avgWaitMin"
                  name="Avg Wait (min)"
                  fill="#0d9488"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Split: Queue Table + AI Coordination Preview + Activity Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#0f2544]">
                  Live Patient Queue Snapshot
                </h3>
                <p className="text-xs text-slate-500">
                  Synthetic check-ins prioritized for desk coordination
                </p>
              </div>
              <Link
                to="/queue"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f2544] hover:text-teal-700"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <DataTable columns={queueColumns} rows={queue.slice(0, 5)} />
          </div>

          {/* AI Coordination Quick Review Card */}
          {featuredBrief && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-[#0f2544] text-teal-300">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0f2544]">
                      AI Coordination Spotlight — {featuredBrief.patientName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Administrative packet summary • Non-diagnostic
                    </p>
                  </div>
                </div>
                <StatusBadge
                  label={
                    featuredBrief.staffApproved
                      ? 'Staff Approved'
                      : 'Pending Review'
                  }
                />
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3 text-xs text-slate-700 space-y-1">
                <p className="font-semibold text-[#0f2544]">
                  {featuredBrief.routingSuggestion}
                </p>
                <p>{featuredBrief.summaryBullets[0]}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  to="/ai-coordination"
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  Open full AI Coordination Panel →
                </Link>
                <button
                  type="button"
                  onClick={() => toggleBriefApproval(featuredBrief.id)}
                  className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {featuredBrief.staffApproved
                    ? 'Verified by Staff'
                    : 'Verify & Approve'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Activity & Notifications Column */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#0f2544] text-white">
            <div className="flex items-center gap-2">
              <BellRing className="w-4 h-4 text-teal-300" />
              <h3 className="text-sm font-semibold">
                Patient Activity & Alerts
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-teal-500 text-[#08172e]">
              {unreadNotifs} new
            </span>
          </div>

          <div className="flex-1">
            <ActivityFeed
              notifications={notifications}
              onMarkRead={markNotificationRead}
              limit={5}
            />
          </div>

          <Link
            to="/notifications"
            className="block text-center py-3 text-xs font-semibold text-[#0f2544] bg-slate-50 hover:bg-slate-100 border-t border-slate-200"
          >
            Open Activity & Notifications Center →
          </Link>
        </div>
      </div>
    </div>
  );
}
