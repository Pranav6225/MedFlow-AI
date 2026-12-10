import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardPlus, ShieldCheck } from 'lucide-react';
import { DEPARTMENTS } from '../data/syntheticData';
import { useMedFlow } from '../context/MedFlowContext';
import {
  FormField,
  PrimaryButton,
  SecondaryButton,
  SelectInput,
  TextArea,
  TextInput,
} from '../components/FormComponents';

const INITIAL_FORM = {
  name: '',
  age: '',
  gender: 'Female',
  phone: '',
  department: DEPARTMENTS[0],
  priority: 'Routine',
  visitReason: '',
  documentTitle: 'Patient Intake Packet',
  documentCategory: 'Intake Form',
};

export default function PatientRegistrationPage() {
  const { registerPatient } = useMedFlow();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [createdResult, setCreatedResult] = useState(null);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Synthetic patient name is required.';
    if (!form.age || Number(form.age) < 0 || Number(form.age) > 120) {
      nextErrors.age = 'Enter a valid synthetic age (0–120).';
    }
    if (!form.phone.trim()) nextErrors.phone = 'Synthetic contact number is required.';
    if (!form.visitReason.trim()) {
      nextErrors.visitReason = 'Please enter an administrative visit reason.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const result = registerPatient(form);
    setCreatedResult(result);
    setForm(INITIAL_FORM);
  };

  const fillSyntheticSample = () => {
    setForm({
      name: 'Liam O’Connor (Synthetic)',
      age: '48',
      gender: 'Male',
      phone: '(555) 019-4412',
      department: 'Cardiology Coordination',
      priority: 'Priority',
      visitReason: 'Scheduled referral packet handoff & follow-up slot booking',
      documentTitle: 'External Referral & Consent Packet',
      documentCategory: 'Referral Letter',
    });
    setErrors({});
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-slate-700">
          <span className="font-semibold text-teal-800">
            Synthetic Data & Administrative Intake Only:
          </span>{' '}
          Do not enter real patient names, contact details, or medical diagnoses.
          Registered entries appear immediately in the local demo Queue and Records views.
        </div>
      </div>

      {createdResult && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-emerald-900">
                Synthetic Patient Registered ({createdResult.patient.id})
              </p>
              <p className="text-emerald-700">
                Assigned Queue Token{' '}
                <span className="font-semibold">{createdResult.queueItem.token}</span>{' '}
                to {createdResult.queueItem.department}.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/queue"
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
            >
              Open Queue
            </Link>
            <Link
              to="/records"
              className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-800 text-xs font-medium hover:bg-emerald-100"
            >
              View Records
            </Link>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-sky-50 text-sky-600">
              <ClipboardPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                New Check-in & Coordination Intake
              </h2>
              <p className="text-xs text-slate-500">
                Captures synthetic demographics, department routing, and intake packet metadata
              </p>
            </div>
          </div>
          <SecondaryButton type="button" onClick={fillSyntheticSample}>
            Auto-fill Synthetic Sample
          </SecondaryButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField
            label="Full Name (Synthetic)"
            htmlFor="patient-name"
            required
            error={errors.name}
          >
            <TextInput
              id="patient-name"
              placeholder="e.g., Nadia Hassan (Synthetic)"
              value={form.name}
              onChange={handleChange('name')}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Age"
              htmlFor="patient-age"
              required
              error={errors.age}
            >
              <TextInput
                id="patient-age"
                type="number"
                min="0"
                max="120"
                placeholder="35"
                value={form.age}
                onChange={handleChange('age')}
              />
            </FormField>

            <FormField label="Gender" htmlFor="patient-gender">
              <SelectInput
                id="patient-gender"
                value={form.gender}
                onChange={handleChange('gender')}
                options={['Female', 'Male', 'Non-binary', 'Prefer not to say']}
              />
            </FormField>
          </div>

          <FormField
            label="Contact Number (Synthetic)"
            htmlFor="patient-phone"
            required
            error={errors.phone}
          >
            <TextInput
              id="patient-phone"
              placeholder="(555) 010-9988"
              value={form.phone}
              onChange={handleChange('phone')}
            />
          </FormField>

          <FormField label="Target Department Desk" htmlFor="patient-dept">
            <SelectInput
              id="patient-dept"
              value={form.department}
              onChange={handleChange('department')}
              options={DEPARTMENTS}
            />
          </FormField>

          <FormField label="Queue Routing Tier" htmlFor="patient-priority">
            <SelectInput
              id="patient-priority"
              value={form.priority}
              onChange={handleChange('priority')}
              options={['Routine', 'Scheduled', 'Priority']}
            />
          </FormField>

          <FormField
            label="Intake Document Category"
            htmlFor="doc-category"
            hint="Used to organize uploaded packets for staff review"
          >
            <SelectInput
              id="doc-category"
              value={form.documentCategory}
              onChange={handleChange('documentCategory')}
              options={[
                'Intake Form',
                'Referral Letter',
                'Consent Form',
                'Lab Receipt',
                'Discharge Summary',
              ]}
            />
          </FormField>
        </div>

        <FormField
          label="Initial Document Label"
          htmlFor="doc-title"
        >
          <TextInput
            id="doc-title"
            placeholder="e.g., Patient Intake Packet"
            value={form.documentTitle}
            onChange={handleChange('documentTitle')}
          />
        </FormField>

        <FormField
          label="Administrative Visit / Coordination Reason"
          htmlFor="visit-reason"
          required
          error={errors.visitReason}
          hint="Describe scheduling, paperwork, or check-in purpose only (no clinical diagnosis)."
        >
          <TextArea
            id="visit-reason"
            placeholder="e.g., Scheduled imaging check-in and referral form verification"
            value={form.visitReason}
            onChange={handleChange('visitReason')}
          />
        </FormField>

        <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
          <SecondaryButton
            type="button"
            onClick={() => {
              setForm(INITIAL_FORM);
              setErrors({});
            }}
          >
            Reset Form
          </SecondaryButton>
          <PrimaryButton type="submit">
            Register & Issue Queue Token
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
}
