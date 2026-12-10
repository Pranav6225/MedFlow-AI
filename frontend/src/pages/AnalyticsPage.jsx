import { BarChart3, Clock, FileCheck2, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DEPARTMENT_WAIT_DATA,
  DOCUMENT_VERIFICATION_DATA,
  FOLLOW_UP_OUTCOME_DATA,
  HOURLY_FLOW_DATA,
} from '../data/syntheticData';
import StatCard from '../components/StatCard';

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Avg. Check-in Wait"
          value="12.5 min"
          trend="-18%"
          subtitle="vs. prior 7-day baseline"
          icon={Clock}
          accent="teal"
        />
        <StatCard
          title="Daily Intake Throughput"
          value="150"
          trend="+11%"
          subtitle="synthetic visits coordinated"
          icon={TrendingUp}
          accent="navy"
        />
        <StatCard
          title="Staff Verification Rate"
          value="89%"
          subtitle="packets verified within 30m"
          icon={FileCheck2}
          accent="teal"
        />
        <StatCard
          title="Follow-up Confirmation"
          value="80%"
          subtitle="confirmed or completed"
          icon={BarChart3}
          accent="navy"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-[#0f2544]">
              Average Wait Time by Department (Minutes)
            </h2>
            <p className="text-xs text-slate-500">
              Synthetic operational queue latency across coordination desks
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={DEPARTMENT_WAIT_DATA}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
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
                  fill="#0f2544"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-[#0f2544]">
              Hourly Patient Flow Balance
            </h2>
            <p className="text-xs text-slate-500">
              Check-ins arrived vs. desk coordinations completed
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={HOURLY_FLOW_DATA}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="checkIns"
                  name="Arrivals"
                  stroke="#0f2544"
                  fill="#0f2544"
                  fillOpacity={0.16}
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#0d9488"
                  fill="#0d9488"
                  fillOpacity={0.22}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-[#0f2544]">
              Weekly Document Organization & Staff Sign-off
            </h2>
            <p className="text-xs text-slate-500">
              Verified packets vs. pending staff review
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={DOCUMENT_VERIFICATION_DATA}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="verified"
                  name="Staff Verified"
                  stackId="docs"
                  fill="#0d9488"
                />
                <Bar
                  dataKey="pendingReview"
                  name="Pending Review"
                  stackId="docs"
                  fill="#f59e0b"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-[#0f2544]">
              Follow-up Outreach Outcomes
            </h2>
            <p className="text-xs text-slate-500">
              Synthetic outreach status breakdown across channels
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={FOLLOW_UP_OUTCOME_DATA}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={3}
                >
                  {FOLLOW_UP_OUTCOME_DATA.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
