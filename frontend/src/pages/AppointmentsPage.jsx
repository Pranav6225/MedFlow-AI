import { useEffect, useState } from 'react';
import { CalendarCheck2, CalendarClock, CheckCircle2, Clock } from 'lucide-react';
import { COORDINATORS, DEPARTMENTS } from '../data/syntheticData';
import { useMedFlow } from '../context/MedFlowContext';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import ModuleStateBanner from '../components/ModuleStateBanner';
import {
  FormField,
  PrimaryButton,
  SelectInput,
  TextInput,
} from '../components/FormComponents';

const TIME_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:15 AM',
  '11:00 AM',
  '01:30 PM',
  '02:00 PM',
  '03:15 PM',
  '04:00 PM',
];

export default function AppointmentsPage() {
  const {
    patients,
    appointments,
    scheduleAppointment,
    updateAppointmentStatus,
    moduleStates,
    reloadAppointments,
  } = useMedFlow();

  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedSlot, setSelectedSlot] = useState('10:15 AM');
  const [bookingToast, setBookingToast] = useState(null);

  const [form, setForm] = useState({
    patientId: patients[0]?.id || 'SYN-1001',
    department: DEPARTMENTS[0],
    coordinator: COORDINATORS[0],
    date: '2026-12-10',
    visitType: 'Intake Packet & Care Coordination',
    room: 'Coord Suite A',
  });

  useEffect(() => {
    if (
      patients.length > 0 &&
      !patients.some((p) => p.id === form.patientId)
    ) {
      setForm((prev) => ({ ...prev, patientId: patients[0].id }));
    }
  }, [patients, form.patientId]);

  const takenSlots = appointments
    .filter((a) => a.date === form.date && a.status !== 'Cancelled')
    .map((a) => a.timeSlot);

  const filteredAppointments = appointments.filter(
    (a) => statusFilter === 'All' || a.status === statusFilter
  );

  const confirmedCount = appointments.filter(
    (a) => a.status === 'Confirmed'
  ).length;
  const pendingCount = appointments.filter(
    (a) => a.status === 'Pending'
  ).length;
  const completedCount = appointments.filter(
    (a) => a.status === 'Completed'
  ).length;

  const handleBook = (e) => {
    e.preventDefault();
    if (!form.visitType.trim()) return;
    const created = scheduleAppointment({
      ...form,
      timeSlot: selectedSlot,
    });
    setBookingToast(
      `Scheduled ${created.patientName} (${created.id}) on ${created.date} at ${created.timeSlot}`
    );
  };

  const columns = [
    {
      key: 'id',
      header: 'Slot ID',
      render: (row) => (
        <span className="font-bold text-[#0f2544]">{row.id}</span>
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
    {
      key: 'date',
      header: 'Date & Time',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.date}</p>
          <p className="text-xs text-teal-700 font-semibold">{row.timeSlot}</p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department & Room',
      render: (row) => (
        <div>
          <p className="text-slate-900">{row.department}</p>
          <p className="text-xs text-slate-500">{row.room}</p>
        </div>
      ),
    },
    { key: 'visitType', header: 'Coordination Purpose' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge label={row.status} />,
    },
    {
      key: 'actions',
      header: 'Manage',
      render: (row) => (
        <SelectInput
          aria-label={`Update status for ${row.id}`}
          value={row.status}
          onChange={(e) => updateAppointmentStatus(row.id, e.target.value)}
          className="py-1.5 px-2.5 text-xs min-w-[125px]"
          options={['Confirmed', 'Pending', 'Completed', 'Rescheduled', 'Cancelled']}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Confirmed Desk Slots"
          value={confirmedCount}
          subtitle="Synthetic patient arrivals booked"
          icon={CalendarCheck2}
          accent="teal"
        />
        <StatCard
          title="Pending Confirmations"
          value={pendingCount}
          subtitle="Awaiting check-in reminder"
          icon={Clock}
          accent="navy"
        />
        <StatCard
          title="Completed Coordinations"
          value={completedCount}
          subtitle="Closed administrative visits"
          icon={CheckCircle2}
          accent="teal"
        />
      </div>

      <ModuleStateBanner
        moduleName="appointments"
        loading={moduleStates.appointments.loading}
        error={moduleStates.appointments.error}
        isEmpty={
          !moduleStates.appointments.loading &&
          !moduleStates.appointments.error &&
          appointments.length === 0
        }
        onRetry={reloadAppointments}
      />

      {bookingToast && (
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex items-center justify-between gap-3 text-sm text-teal-900">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
            <span className="font-medium">{bookingToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setBookingToast(null)}
            className="text-xs font-semibold text-teal-800 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Scheduling Interface */}
      <form
        onSubmit={handleBook}
        className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <div className="p-2 rounded-lg bg-[#0f2544] text-teal-300">
            <CalendarClock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0f2544]">
              Schedule Coordination Appointment
            </h2>
            <p className="text-xs text-slate-500">
              Select a synthetic patient, date, coordinator desk, and open time slot
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField label="Synthetic Patient" htmlFor="apt-patient">
            <SelectInput
              id="apt-patient"
              value={form.patientId}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, patientId: e.target.value }))
              }
              options={patients.map((p) => ({
                value: p.id,
                label: `${p.name} (${p.id})`,
              }))}
            />
          </FormField>

          <FormField label="Department Desk" htmlFor="apt-dept">
            <SelectInput
              id="apt-dept"
              value={form.department}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, department: e.target.value }))
              }
              options={DEPARTMENTS}
            />
          </FormField>

          <FormField label="Assigned Coordinator" htmlFor="apt-coord">
            <SelectInput
              id="apt-coord"
              value={form.coordinator}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, coordinator: e.target.value }))
              }
              options={COORDINATORS}
            />
          </FormField>

          <FormField label="Appointment Date" htmlFor="apt-date">
            <TextInput
              id="apt-date"
              type="date"
              value={form.date}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, date: e.target.value }))
              }
            />
          </FormField>

          <FormField label="Room / Desk" htmlFor="apt-room">
            <TextInput
              id="apt-room"
              value={form.room}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, room: e.target.value }))
              }
            />
          </FormField>

          <FormField label="Administrative Visit Purpose" htmlFor="apt-purpose" required>
            <TextInput
              id="apt-purpose"
              value={form.visitType}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, visitType: e.target.value }))
              }
              required
            />
          </FormField>
        </div>

        {/* Time Slot Selector */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-[#0f2544]">
            Available Desk Time Slots ({form.date})
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {TIME_SLOTS.map((slot) => {
              const isTaken = takenSlots.includes(slot);
              const isSelected = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0f2544] text-white border-[#0f2544] shadow-xs'
                      : isTaken
                      ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400 hover:text-teal-700'
                  }`}
                >
                  <span>{slot}</span>
                  {isTaken && !isSelected && (
                    <span className="block text-[10px] font-normal">Busy</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <PrimaryButton type="submit">
            <CalendarClock className="w-4 h-4 text-teal-300" />
            <span>Book Coordination Slot ({selectedSlot})</span>
          </PrimaryButton>
        </div>
      </form>

      {/* Filter & Appointments Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#0f2544]">
            Scheduled Synthetic Appointments
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Confirmed', 'Pending', 'Completed', 'Rescheduled'].map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[#0f2544] text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {status}
                </button>
              )
            )}
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={filteredAppointments}
          emptyMessage="No synthetic appointments match the selected status."
        />
      </div>
    </div>
  );
}
