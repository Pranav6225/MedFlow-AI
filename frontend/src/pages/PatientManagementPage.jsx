import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  FileText,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { DEPARTMENTS } from '../data/syntheticData';
import { useMedFlow } from '../context/MedFlowContext';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import ModuleStateBanner from '../components/ModuleStateBanner';
import {
  PrimaryButton,
  SelectInput,
} from '../components/FormComponents';

export default function PatientManagementPage() {
  const {
    patients,
    appointments,
    toggleDocumentVerification,
    moduleStates,
    reloadPatientsAndCoordination,
  } = useMedFlow();
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(patients[0]?.id || null);

  const filteredPatients = patients.filter((p) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      p.name.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.visitReason.toLowerCase().includes(q);
    const matchesDept = deptFilter === 'All' || p.department === deptFilter;
    const matchesStatus =
      statusFilter === 'All' || p.intakeStatus === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  const activePatient =
    patients.find((p) => p.id === selectedId) || filteredPatients[0];

  const verifiedCount = patients.filter(
    (p) => p.intakeStatus === 'Verified'
  ).length;
  const pendingReviewCount = patients.filter(
    (p) => p.intakeStatus === 'Pending Review'
  ).length;

  const patientAppointments = activePatient
    ? appointments.filter((a) => a.patientId === activePatient.id)
    : [];

  const columns = [
    {
      key: 'id',
      header: 'Synthetic ID',
      render: (row) => (
        <span className="font-bold text-[#0f2544]">{row.id}</span>
      ),
    },
    {
      key: 'name',
      header: 'Patient Name',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#0f2544]">{row.name}</p>
          <p className="text-xs text-slate-500">
            {row.age} yrs • {row.gender} • {row.phone}
          </p>
        </div>
      ),
    },
    { key: 'department', header: 'Department' },
    {
      key: 'coordinationStage',
      header: 'Stage',
      render: (row) => <StatusBadge label={row.coordinationStage} />,
    },
    {
      key: 'intakeStatus',
      header: 'Packet Status',
      render: (row) => <StatusBadge label={row.intakeStatus} />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Synthetic Patients"
          value={patients.length}
          subtitle="Active coordination directory"
          icon={Users}
          accent="navy"
        />
        <StatCard
          title="Verified Intake Packets"
          value={verifiedCount}
          subtitle="Signed off by healthcare staff"
          icon={CheckCircle2}
          accent="teal"
        />
        <StatCard
          title="Pending Staff Review"
          value={pendingReviewCount}
          subtitle="Awaiting administrative confirmation"
          icon={ShieldCheck}
          accent="navy"
        />
      </div>

      {/* Search & Filters Bar */}
      <ModuleStateBanner
        moduleName="synthetic patients"
        loading={moduleStates.patients.loading}
        error={moduleStates.patients.error}
        isEmpty={
          !moduleStates.patients.loading &&
          !moduleStates.patients.error &&
          patients.length === 0
        }
        onRetry={reloadPatientsAndCoordination}
      />

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex-1 flex items-center gap-2.5 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/60">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            aria-label="Search synthetic patients"
            placeholder="Search synthetic patient name, ID (SYN-1001), or check-in reason..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-48">
            <SelectInput
              aria-label="Filter by department"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              options={['All', ...DEPARTMENTS]}
            />
          </div>
          <div className="w-40">
            <SelectInput
              aria-label="Filter by verification status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={['All', 'Verified', 'Pending Review']}
            />
          </div>
          <Link to="/registration">
            <PrimaryButton type="button">
              <Plus className="w-4 h-4" />
              <span>Add Synthetic Patient</span>
            </PrimaryButton>
          </Link>
        </div>
      </div>

      {/* Directory + Inspector Split */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3">
          <DataTable
            columns={columns}
            rows={filteredPatients}
            onRowClick={(row) => setSelectedId(row.id)}
            emptyMessage="No synthetic patients match your current filters."
          />
        </div>

        <div className="xl:col-span-2">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-5">
            {activePatient ? (
              <>
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-teal-700">
                      {activePatient.id} • SYNTHETIC PROFILE
                    </span>
                    <h2 className="text-lg font-bold text-[#0f2544] mt-0.5">
                      {activePatient.name}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {activePatient.department} • Registered{' '}
                      {activePatient.registeredAt}
                    </p>
                  </div>
                  <StatusBadge label={activePatient.intakeStatus} />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-[#f4f7fb] rounded-xl p-3.5 border border-slate-200/70">
                  <div>
                    <span className="text-slate-500 block">Age / Gender</span>
                    <span className="font-semibold text-[#0f2544]">
                      {activePatient.age} yrs • {activePatient.gender}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Phone (Synthetic)</span>
                    <span className="font-semibold text-[#0f2544]">
                      {activePatient.phone}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-500 block">
                      Administrative Visit Reason
                    </span>
                    <span className="font-medium text-slate-800">
                      {activePatient.visitReason}
                    </span>
                  </div>
                </div>

                {/* Quick Links */}
                <div className="flex flex-wrap gap-2">
                  <Link
                    to="/appointments"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0f2544]/8 hover:bg-[#0f2544]/15 text-[#0f2544] text-xs font-semibold transition-colors"
                  >
                    <CalendarClock className="w-3.5 h-3.5 text-teal-600" />
                    Schedule Slot ({patientAppointments.length})
                  </Link>
                  <Link
                    to="/ai-coordination"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-semibold border border-teal-200 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                    AI Coordination Panel
                  </Link>
                </div>

                {/* Documents & Staff Verification */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Organized Administrative Packets
                  </h3>
                  {activePatient.documents.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center border border-dashed border-slate-200 rounded-lg">
                      No intake documents uploaded yet.
                    </p>
                  ) : (
                    activePatient.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="border border-slate-200 rounded-xl p-3.5 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-[#0f2544] shrink-0" />
                            <div>
                              <p className="text-sm font-semibold text-[#0f2544]">
                                {doc.title}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {doc.category} • {doc.uploadedAt}
                              </p>
                            </div>
                          </div>
                          <StatusBadge
                            label={
                              doc.staffVerified ? 'Verified' : 'Pending Review'
                            }
                          />
                        </div>
                        <p className="text-xs text-slate-600 bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                          {doc.aiOrganizationNote}
                        </p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] text-slate-500">
                            {doc.staffVerified
                              ? `Signed by ${doc.verifiedBy}`
                              : 'Pending staff confirmation'}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              toggleDocumentVerification(activePatient.id, doc.id)
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              doc.staffVerified
                                ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                : 'bg-teal-600 text-white hover:bg-teal-700'
                            }`}
                          >
                            {doc.staffVerified ? 'Unmark' : 'Verify as Staff'}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-500 text-center py-8">
                Select a synthetic patient row to inspect profile details.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
