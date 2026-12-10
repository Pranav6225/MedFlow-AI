import { useState } from 'react';
import { Clock, ListOrdered, CheckCircle2, Users } from 'lucide-react';
import { DEPARTMENTS } from '../data/syntheticData';
import { useMedFlow } from '../context/MedFlowContext';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import ModuleStateBanner from '../components/ModuleStateBanner';
import { SelectInput } from '../components/FormComponents';

const STAGE_ORDER = ['Waiting', 'In Intake', 'With Coordinator', 'Completed'];

export default function PatientQueuePage() {
  const { queue, updateQueueStatus, moduleStates, reloadQueue } =
    useMedFlow();
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedStage, setSelectedStage] = useState('All');

  const filteredQueue = queue.filter((item) => {
    const deptMatch = selectedDept === 'All' || item.department === selectedDept;
    const stageMatch = selectedStage === 'All' || item.status === selectedStage;
    return deptMatch && stageMatch;
  });

  const waitingCount = queue.filter((q) => q.status === 'Waiting').length;
  const inProgressCount = queue.filter(
    (q) => q.status === 'In Intake' || q.status === 'With Coordinator'
  ).length;
  const completedCount = queue.filter((q) => q.status === 'Completed').length;

  const columns = [
    {
      key: 'token',
      header: 'Token',
      render: (row) => (
        <span className="font-bold text-sky-700">{row.token}</span>
      ),
    },
    {
      key: 'patientName',
      header: 'Synthetic Patient',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.patientName}</p>
          <p className="text-xs text-slate-500">{row.patientId}</p>
        </div>
      ),
    },
    { key: 'department', header: 'Department' },
    { key: 'desk', header: 'Assigned Desk' },
    {
      key: 'priority',
      header: 'Priority Tier',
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
      header: 'Current Stage',
      render: (row) => <StatusBadge label={row.status} />,
    },
    {
      key: 'actions',
      header: 'Advance Stage',
      render: (row) => {
        const currentIndex = STAGE_ORDER.indexOf(row.status);
        const nextStage =
          currentIndex >= 0 && currentIndex < STAGE_ORDER.length - 1
            ? STAGE_ORDER[currentIndex + 1]
            : null;

        return (
          <div className="flex items-center gap-2">
            {nextStage ? (
              <button
                type="button"
                onClick={() => updateQueueStatus(row.id, nextStage)}
                className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Move to {nextStage}
              </button>
            ) : (
              <span className="text-xs text-slate-400">Completed</span>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Waiting in Lobby"
          value={waitingCount}
          subtitle="Awaiting desk call"
          icon={Clock}
          accent="blue"
        />
        <StatCard
          title="In Intake / With Coordinator"
          value={inProgressCount}
          subtitle="Actively being coordinated"
          icon={Users}
          accent="teal"
        />
        <StatCard
          title="Completed Today"
          value={completedCount}
          subtitle="Checked out / routed"
          icon={CheckCircle2}
          accent="blue"
        />
      </div>

      {/* Filters */}
      <ModuleStateBanner
        moduleName="queue tokens"
        loading={moduleStates.queue.loading}
        error={moduleStates.queue.error}
        isEmpty={
          !moduleStates.queue.loading &&
          !moduleStates.queue.error &&
          queue.length === 0
        }
        onRetry={reloadQueue}
      />

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <ListOrdered className="w-4 h-4 text-teal-600" />
          <span>Queue Filters</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full sm:w-auto sm:min-w-[420px]">
          <SelectInput
            aria-label="Filter by department"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            options={['All', ...DEPARTMENTS]}
          />
          <SelectInput
            aria-label="Filter by stage"
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            options={['All', ...STAGE_ORDER]}
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={filteredQueue}
        emptyMessage="No synthetic patients match the selected queue filters."
      />
    </div>
  );
}
