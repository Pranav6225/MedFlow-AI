import { useEffect, useState } from 'react';
import { CalendarCheck, CheckCircle2, Clock, Plus } from 'lucide-react';
import { DEPARTMENTS } from '../data/syntheticData';
import { useMedFlow } from '../context/MedFlowContext';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import ModuleStateBanner from '../components/ModuleStateBanner';
import {
  FormField,
  PrimaryButton,
  SecondaryButton,
  SelectInput,
  TextInput,
} from '../components/FormComponents';

export default function FollowUpManagementPage() {
  const {
    followUps,
    patients,
    updateFollowUpStatus,
    addFollowUp,
    moduleStates,
    reloadFollowUps,
  } = useMedFlow();
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newTask, setNewTask] = useState({
    patientId: patients[0]?.id || 'SYN-1001',
    department: DEPARTMENTS[0],
    dueDate: '2026-12-15',
    channel: 'Phone Call',
    taskSummary: '',
  });

  useEffect(() => {
    if (
      patients.length > 0 &&
      !patients.some((p) => p.id === newTask.patientId)
    ) {
      setNewTask((prev) => ({ ...prev, patientId: patients[0].id }));
    }
  }, [patients, newTask.patientId]);

  const filteredFollowUps = followUps.filter(
    (item) => statusFilter === 'All' || item.status === statusFilter
  );

  const pendingCount = followUps.filter((f) => f.status === 'Pending').length;
  const confirmedCount = followUps.filter((f) => f.status === 'Confirmed').length;
  const completedCount = followUps.filter((f) => f.status === 'Completed').length;

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTask.taskSummary.trim()) return;
    const matchedPatient = patients.find((p) => p.id === newTask.patientId);
    addFollowUp({
      ...newTask,
      patientName: matchedPatient?.name || 'Synthetic Patient',
    });
    setNewTask((prev) => ({ ...prev, taskSummary: '' }));
    setShowAddForm(false);
  };

  const columns = [
    {
      key: 'patientName',
      header: 'Synthetic Patient',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.patientName}</p>
          <p className="text-xs text-slate-500">
            {row.patientId} • {row.department}
          </p>
        </div>
      ),
    },
    { key: 'dueDate', header: 'Target Date' },
    { key: 'channel', header: 'Channel' },
    {
      key: 'taskSummary',
      header: 'Administrative Outreach Objective',
      cellClassName: 'max-w-xs',
    },
    { key: 'assignedTo', header: 'Owner' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge label={row.status} />,
    },
    {
      key: 'actions',
      header: 'Update',
      render: (row) => (
        <SelectInput
          aria-label={`Update status for ${row.patientName}`}
          value={row.status}
          onChange={(e) => updateFollowUpStatus(row.id, e.target.value)}
          className="py-1.5 px-2.5 text-xs min-w-[130px]"
          options={['Pending', 'Confirmed', 'Completed', 'Rescheduled']}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Pending Outreach"
          value={pendingCount}
          subtitle="Needs coordinator confirmation"
          icon={Clock}
          accent="blue"
        />
        <StatCard
          title="Confirmed Appointments"
          value={confirmedCount}
          subtitle="Patient arrival acknowledged"
          icon={CalendarCheck}
          accent="teal"
        />
        <StatCard
          title="Completed Follow-ups"
          value={completedCount}
          subtitle="Closed administrative loops"
          icon={CheckCircle2}
          accent="blue"
        />
      </div>

      <ModuleStateBanner
        moduleName="follow-up tasks"
        loading={moduleStates.followUps.loading}
        error={moduleStates.followUps.error}
        isEmpty={
          !moduleStates.followUps.loading &&
          !moduleStates.followUps.error &&
          followUps.length === 0
        }
        onRetry={reloadFollowUps}
      />

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Pending', 'Confirmed', 'Completed', 'Rescheduled'].map(
            (status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === status
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {status}
              </button>
            )
          )}
        </div>

        <PrimaryButton
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Follow-up</span>
        </PrimaryButton>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreateTask}
          className="bg-white border border-teal-200 rounded-xl p-5 shadow-xs space-y-4"
        >
          <h3 className="text-sm font-semibold text-slate-900">
            New Administrative Follow-up Task
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <FormField label="Synthetic Patient" htmlFor="fu-patient">
              <SelectInput
                id="fu-patient"
                value={newTask.patientId}
                onChange={(e) =>
                  setNewTask((prev) => ({ ...prev, patientId: e.target.value }))
                }
                options={patients.map((p) => ({
                  value: p.id,
                  label: `${p.name} (${p.id})`,
                }))}
              />
            </FormField>

            <FormField label="Department" htmlFor="fu-dept">
              <SelectInput
                id="fu-dept"
                value={newTask.department}
                onChange={(e) =>
                  setNewTask((prev) => ({ ...prev, department: e.target.value }))
                }
                options={DEPARTMENTS}
              />
            </FormField>

            <FormField label="Target Date" htmlFor="fu-date">
              <TextInput
                id="fu-date"
                type="date"
                value={newTask.dueDate}
                onChange={(e) =>
                  setNewTask((prev) => ({ ...prev, dueDate: e.target.value }))
                }
              />
            </FormField>

            <FormField label="Outreach Channel" htmlFor="fu-channel">
              <SelectInput
                id="fu-channel"
                value={newTask.channel}
                onChange={(e) =>
                  setNewTask((prev) => ({ ...prev, channel: e.target.value }))
                }
                options={['Phone Call', 'SMS Reminder', 'Portal Check-in']}
              />
            </FormField>
          </div>

          <FormField
            label="Administrative Outreach Note"
            htmlFor="fu-summary"
            required
          >
            <TextInput
              id="fu-summary"
              placeholder="e.g., Confirm imaging packet receipt & arrival window"
              value={newTask.taskSummary}
              onChange={(e) =>
                setNewTask((prev) => ({ ...prev, taskSummary: e.target.value }))
              }
              required
            />
          </FormField>

          <div className="flex items-center justify-end gap-2">
            <SecondaryButton
              type="button"
              onClick={() => setShowAddForm(false)}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit">Add Follow-up Task</PrimaryButton>
          </div>
        </form>
      )}

      <DataTable
        columns={columns}
        rows={filteredFollowUps}
        emptyMessage="No follow-up tasks match the selected status."
      />
    </div>
  );
}
