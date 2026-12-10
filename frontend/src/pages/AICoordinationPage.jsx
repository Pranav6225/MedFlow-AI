import { useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import { useMedFlow } from '../context/MedFlowContext';
import CoordinationBriefCard from '../components/CoordinationBriefCard';
import StatCard from '../components/StatCard';
import ModuleStateBanner from '../components/ModuleStateBanner';
import {
  FormField,
  SelectInput,
  TealButton,
  TextArea,
} from '../components/FormComponents';

export default function AICoordinationPage() {
  const {
    patients,
    coordinationBriefs,
    generateCoordinationBrief,
    toggleBriefApproval,
    moduleStates,
    reloadPatientsAndCoordination,
  } = useMedFlow();

  const [patientId, setPatientId] = useState(patients[0]?.id || 'SYN-1001');
  const [packetType, setPacketType] = useState('External Clinic Referral Letter');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (
      patients.length > 0 &&
      !patients.some((p) => p.id === patientId)
    ) {
      setPatientId(patients[0].id);
    }
  }, [patients, patientId]);

  const approvedCount = coordinationBriefs.filter((b) => b.staffApproved).length;
  const pendingCount = coordinationBriefs.filter((b) => !b.staffApproved).length;

  const handleGenerate = (e) => {
    e.preventDefault();
    generateCoordinationBrief({ patientId, packetType, notes });
    setNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Safety Banner */}
      <div className="bg-[#0f2544] text-white rounded-xl p-4 sm:p-5 flex items-start gap-3.5 shadow-xs">
        <ShieldAlert className="w-5 h-5 text-teal-300 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm space-y-1">
          <p className="font-semibold text-teal-300">
            AI Coordination Guardrails — Administrative Support Only
          </p>
          <p className="text-slate-200 leading-relaxed">
            This panel organizes intake paperwork, recommends department desk
            routing, and drafts administrative reminders for synthetic patients. It
            never diagnoses conditions, prescribes medications, or replaces clinicians.
            Every output requires authorized staff verification.
          </p>
        </div>
      </div>

      {/* Stats */}
      <ModuleStateBanner
        moduleName="care coordination records"
        loading={moduleStates.coordination.loading}
        error={moduleStates.coordination.error}
        isEmpty={
          !moduleStates.coordination.loading &&
          !moduleStates.coordination.error &&
          coordinationBriefs.length === 0
        }
        onRetry={reloadPatientsAndCoordination}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Generated Coordination Briefs"
          value={coordinationBriefs.length}
          subtitle="Synthetic administrative summaries"
          icon={Sparkles}
          accent="navy"
        />
        <StatCard
          title="Staff Verified Briefs"
          value={approvedCount}
          subtitle="Approved for desk workflow"
          icon={CheckCircle2}
          accent="teal"
        />
        <StatCard
          title="Pending Staff Sign-Off"
          value={pendingCount}
          subtitle="Requires human review"
          icon={ShieldAlert}
          accent="navy"
        />
      </div>

      {/* Interactive Generator + Brief Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <form
          onSubmit={handleGenerate}
          className="xl:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4 h-fit"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="p-2 rounded-lg bg-teal-50 text-teal-700">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0f2544]">
                Run Coordination Assistant
              </h2>
              <p className="text-xs text-slate-500">
                Simulated front-end intake & routing organizer
              </p>
            </div>
          </div>

          <FormField label="Select Synthetic Patient" htmlFor="ai-patient">
            <SelectInput
              id="ai-patient"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              options={patients.map((p) => ({
                value: p.id,
                label: `${p.name} (${p.id})`,
              }))}
            />
          </FormField>

          <FormField label="Document / Packet Type" htmlFor="ai-packet">
            <SelectInput
              id="ai-packet"
              value={packetType}
              onChange={(e) => setPacketType(e.target.value)}
              options={[
                'External Clinic Referral Letter',
                'Patient Intake Packet',
                'Imaging Consent & Prep Form',
                'Discharge Administrative Checklist',
                'Outpatient Lab Receipt',
              ]}
            />
          </FormField>

          <FormField
            label="Administrative Intake Context (Optional)"
            htmlFor="ai-notes"
            hint="Enter scheduling or paperwork notes only (no clinical diagnosis)."
          >
            <TextArea
              id="ai-notes"
              rows={3}
              placeholder="e.g., Guardian requested morning desk slot and SMS reminder."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </FormField>

          <TealButton type="submit" className="w-full">
            <Sparkles className="w-4 h-4" />
            <span>Generate Coordination Brief</span>
          </TealButton>
        </form>

        <div className="xl:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0f2544]">
              Coordination Briefs & Staff Verification Queue
            </h2>
            <span className="text-xs text-slate-500">
              {coordinationBriefs.length} total brief(s)
            </span>
          </div>

          {coordinationBriefs.map((brief) => (
            <CoordinationBriefCard
              key={brief.id}
              brief={brief}
              onToggleApprove={toggleBriefApproval}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
