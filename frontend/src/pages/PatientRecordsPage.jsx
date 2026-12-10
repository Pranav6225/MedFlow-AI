import { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  FolderHeart,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useMedFlow } from '../context/MedFlowContext';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import ModuleStateBanner from '../components/ModuleStateBanner';
import { TextInput } from '../components/FormComponents';

export default function PatientRecordsPage() {
  const {
    patients,
    toggleDocumentVerification,
    moduleStates,
    reloadPatientsAndCoordination,
  } = useMedFlow();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState(
    patients[0]?.id || null
  );

  const filteredPatients = patients.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.department.toLowerCase().includes(q)
    );
  });

  const activePatient =
    patients.find((p) => p.id === selectedPatientId) || filteredPatients[0];

  const columns = [
    {
      key: 'id',
      header: 'Record ID',
      render: (row) => (
        <span className="font-semibold text-sky-700">{row.id}</span>
      ),
    },
    {
      key: 'name',
      header: 'Synthetic Patient',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.name}</p>
          <p className="text-xs text-slate-500">
            {row.age} yrs • {row.gender}
          </p>
        </div>
      ),
    },
    { key: 'department', header: 'Department' },
    {
      key: 'documents',
      header: 'Packets',
      render: (row) => `${row.documents.length} file(s)`,
    },
    {
      key: 'intakeStatus',
      header: 'Verification',
      render: (row) => <StatusBadge label={row.intakeStatus} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-slate-700">
          <span className="font-semibold text-amber-900">
            Document Organization & Staff Verification:
          </span>{' '}
          AI notes shown here organize administrative paperwork only (no diagnoses or
          medicine suggestions). Authorized healthcare staff must verify each packet.
        </p>
      </div>

      <ModuleStateBanner
        moduleName="patient records"
        loading={moduleStates.patients.loading}
        error={moduleStates.patients.error}
        isEmpty={
          !moduleStates.patients.loading &&
          !moduleStates.patients.error &&
          patients.length === 0
        }
        onRetry={reloadPatientsAndCoordination}
      />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <TextInput
              aria-label="Search synthetic patient records"
              placeholder="Search by synthetic name, record ID (SYN-1001), or department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-0 focus:ring-0 px-0 py-1"
            />
          </div>

          <DataTable
            columns={columns}
            rows={filteredPatients}
            onRowClick={(row) => setSelectedPatientId(row.id)}
          />
        </div>

        <div className="xl:col-span-2">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
            {activePatient ? (
              <>
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-sky-50 text-sky-600">
                      <FolderHeart className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        {activePatient.name}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {activePatient.id} • {activePatient.department}
                      </p>
                    </div>
                  </div>
                  <StatusBadge label={activePatient.intakeStatus} />
                </div>

                <div className="text-xs text-slate-600 space-y-1 bg-slate-50 rounded-lg p-3 border border-slate-100">
                  <p>
                    <span className="font-semibold text-slate-700">Contact:</span>{' '}
                    {activePatient.phone}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-700">
                      Check-in Reason:
                    </span>{' '}
                    {activePatient.visitReason}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-700">
                      Registered At:
                    </span>{' '}
                    {activePatient.registeredAt}
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Organized Administrative Documents
                  </h3>

                  {activePatient.documents.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center border border-dashed border-slate-200 rounded-lg">
                      No intake documents attached yet.
                    </p>
                  ) : (
                    activePatient.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="border border-slate-200 rounded-xl p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-sky-600 shrink-0" />
                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {doc.title}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {doc.category} • Uploaded {doc.uploadedAt}
                              </p>
                            </div>
                          </div>
                          <StatusBadge
                            label={doc.staffVerified ? 'Verified' : 'Pending Review'}
                          />
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                          {doc.aiOrganizationNote}
                        </p>

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] text-slate-500">
                            {doc.staffVerified
                              ? `Verified by ${doc.verifiedBy}`
                              : 'Awaiting authorized staff confirmation'}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              toggleDocumentVerification(activePatient.id, doc.id)
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                              doc.staffVerified
                                ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                : 'bg-teal-600 text-white hover:bg-teal-700'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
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
                Select a synthetic patient record to inspect organized documents.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
