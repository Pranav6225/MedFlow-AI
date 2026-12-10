import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileEdit,
  Languages,
  Loader2,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { DEPARTMENTS } from '../data/syntheticData';
import { useMedFlow } from '../context/MedFlowContext';
import StatusBadge from '../components/StatusBadge';
import {
  FormField,
  PrimaryButton,
  SecondaryButton,
  SelectInput,
  TealButton,
  TextArea,
  TextInput,
} from '../components/FormComponents';

const LANGUAGES = [
  { value: 'English', label: 'English' },
  { value: 'Hindi', label: 'Hindi (हिन्दी)' },
  { value: 'Hinglish', label: 'Hinglish' },
];

const SYNTHETIC_SAMPLES = {
  English: {
    fullName: 'Rohan Mehta (Synthetic)',
    age: '44',
    gender: 'Male',
    phone: '(555) 018-3340',
    email: 'rohan.mehta@synthetic-demo.org',
    preferredLanguage: 'English',
    departmentPreference: 'Outpatient Imaging',
    originalVisitReason:
      'I am checking in for my scheduled outpatient imaging registration and need to hand over my signed consent packet and confirm tomorrow morning arrival.',
  },
  Hindi: {
    fullName: 'kavita Sharma (Synthetic)',
    age: '52',
    gender: 'Female',
    phone: '(555) 018-4410',
    email: 'kavita.sharma@synthetic-demo.org',
    preferredLanguage: 'Hindi',
    departmentPreference: 'Orthopedics Desk',
    originalVisitReason:
      'मुझे आज ऑर्थोपेडिक्स डेस्क पर अपने डिस्चार्ज पेपर और फॉलो-अप अपॉइंटमेंट की रसीद जमा करनी है और अगले हफ्ते की तारीख कन्फर्म करनी है।',
  },
  Hinglish: {
    fullName: 'Arjun Verma (Synthetic)',
    age: '37',
    gender: 'Male',
    phone: '(555) 018-7721',
    email: 'arjun.verma@synthetic-demo.org',
    preferredLanguage: 'Hinglish',
    departmentPreference: 'Cardiology Coordination',
    originalVisitReason:
      'Mujhe apna external clinic referral letter Cardiology Coordination desk par submit karna hai aur next Monday morning ka check-in slot confirm karwana hai.',
  },
};

const INITIAL_FORM = {
  fullName: '',
  age: '',
  gender: 'Female',
  phone: '',
  email: '',
  preferredLanguage: 'English',
  departmentPreference: DEPARTMENTS[0],
  originalVisitReason: '',
};

export default function PatientIntakePage() {
  const { staffUser, requestIntakeDraft, approveAndSaveIntake } = useMedFlow();

  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});

  const [draftLoading, setDraftLoading] = useState(false);
  const [draftError, setDraftError] = useState(null);
  const [draft, setDraft] = useState(null);
  const [rejectedNotice, setRejectedNotice] = useState(null);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [savedResult, setSavedResult] = useState(null);

  const handleFieldChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const loadSample = (lang) => {
    const sample = SYNTHETIC_SAMPLES[lang];
    if (!sample) return;
    setForm({
      ...sample,
      fullName:
        lang === 'Hindi' ? 'Kavita Sharma (Synthetic)' : sample.fullName,
    });
    setFormErrors({});
    setDraftError(null);
    setRejectedNotice(null);
  };

  const validateInputForm = () => {
    const errs = {};
    if (!form.fullName.trim()) {
      errs.fullName = 'Synthetic patient name is required.';
    }
    const numericAge = Number(form.age);
    if (form.age === '' || Number.isNaN(numericAge) || numericAge < 0 || numericAge > 120) {
      errs.age = 'Enter a valid synthetic age (0–120).';
    }
    if (!form.phone.trim()) {
      errs.phone = 'Synthetic contact number is required.';
    }
    if (form.originalVisitReason.trim().length < 3) {
      errs.originalVisitReason =
        'Enter the administrative visit reason in English, Hindi, or Hinglish.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleGenerateDraft = async (e) => {
    e.preventDefault();
    if (!validateInputForm()) return;

    setDraftLoading(true);
    setDraftError(null);
    setSaveError(null);
    setSavedResult(null);
    setRejectedNotice(null);

    try {
      const generated = await requestIntakeDraft({
        fullName: form.fullName.trim(),
        age: Number(form.age),
        gender: form.gender,
        phone: form.phone.trim(),
        email: form.email.trim(),
        preferredLanguage: form.preferredLanguage,
        departmentPreference: form.departmentPreference,
        originalVisitReason: form.originalVisitReason.trim(),
      });

      setDraft({
        ...generated,
        editedSummary: generated.englishSummary,
        editedCategory: generated.administrativeCategory,
        editedDepartment: generated.suggestedDepartment,
        editedRoutingNote: generated.routingNote,
        editedKeyPointsText: (generated.keyPoints || []).join('\n'),
      });
    } catch (err) {
      setDraftError(
        err.message || 'Unable to generate AI intake draft from backend.'
      );
    } finally {
      setDraftLoading(false);
    }
  };

  const handleOpenManualDraft = () => {
    if (!validateInputForm()) return;
    setDraftError(null);
    setRejectedNotice(null);
    setDraft({
      draftStatus: 'unapproved_draft',
      requiresStaffVerification: true,
      isSynthetic: true,
      originalVisitReason: form.originalVisitReason.trim(),
      preferredLanguage: form.preferredLanguage,
      detectedLanguage: form.preferredLanguage,
      englishSummary: form.originalVisitReason.trim(),
      administrativeCategory: 'Manual Desk Coordination',
      suggestedDepartment: form.departmentPreference,
      routingNote: `Route to ${form.departmentPreference} • Staff-Entered Draft`,
      keyPoints: ['Original multilingual note preserved for staff review.'],
      missingInfoPrompts: [],
      staffAttentionNote: null,
      modelUsed: 'manual-staff-entry',
      editedSummary: form.originalVisitReason.trim(),
      editedCategory: 'Manual Desk Coordination',
      editedDepartment: form.departmentPreference,
      editedRoutingNote: `Route to ${form.departmentPreference} • Staff-Entered Draft`,
      editedKeyPointsText: 'Original multilingual note preserved for staff review.',
    });
  };

  const handleApproveAndSave = async () => {
    if (!draft) return;
    if (!draft.editedSummary.trim()) {
      setSaveError('Approved administrative summary cannot be empty.');
      return;
    }

    setSaving(true);
    setSaveError(null);

    try {
      const keyPoints = draft.editedKeyPointsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const result = await approveAndSaveIntake({
        fullName: form.fullName.trim(),
        age: Number(form.age),
        gender: form.gender,
        phone: form.phone.trim(),
        email: form.email.trim(),
        preferredLanguage: form.preferredLanguage,
        detectedLanguage: draft.detectedLanguage,
        department: draft.editedDepartment,
        originalVisitReason: draft.originalVisitReason,
        approvedSummary: draft.editedSummary.trim(),
        administrativeCategory: draft.editedCategory.trim(),
        routingNote: draft.editedRoutingNote.trim(),
        keyPoints,
      });

      setSavedResult(result);
      setDraft(null);
      setForm(INITIAL_FORM);
    } catch (err) {
      setSaveError(
        err.message || 'Failed to save approved intake record to Supabase.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRejectDraft = () => {
    setDraft(null);
    setSaveError(null);
    setRejectedNotice(
      `Unapproved AI draft rejected by ${staffUser.role} ${staffUser.name}. No record was saved to Supabase.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Safety & Synthetic Data Banner */}
      <div className="bg-[#0f2544] text-white rounded-xl p-4 sm:p-5 flex items-start gap-3.5 shadow-xs">
        <ShieldAlert className="w-5 h-5 text-teal-300 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-teal-300">
              Multilingual Administrative Intake • Synthetic Demo Data Only
            </p>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-teal-500/20 text-teal-200 border border-teal-400/30">
              English / Hindi / Hinglish
            </span>
          </div>
          <p className="text-slate-200 leading-relaxed">
            Converts synthetic patient check-in notes into a structured
            administrative draft. Does not diagnose diseases, prescribe
            medications, or autonomously triage emergencies. Every AI draft
            remains unapproved until reviewed and confirmed by authorized staff.
          </p>
        </div>
      </div>

      {/* Success Banner after Supabase Save */}
      {savedResult && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-emerald-900">
                Approved Synthetic Intake Saved to Supabase (
                {savedResult.patient?.synthetic_code} •{' '}
                {savedResult.coordinationRecord?.record_code})
              </p>
              <p className="text-emerald-700 text-xs mt-0.5">
                Both original patient response and staff-verified summary are
                stored under {savedResult.patient?.department}.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/patients"
              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
            >
              View Patients
            </Link>
            <Link
              to="/ai-coordination"
              className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-900 text-xs font-semibold hover:bg-emerald-100"
            >
              View Coordination
            </Link>
          </div>
        </div>
      )}

      {/* Rejected Draft Notice */}
      {rejectedNotice && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between gap-3 text-xs sm:text-sm text-amber-900">
          <div className="flex items-center gap-2.5">
            <XCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>{rejectedNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setRejectedNotice(null)}
            className="text-xs font-semibold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Intake Input Form */}
      <form
        onSubmit={handleGenerateDraft}
        className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#0f2544] text-teal-300">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0f2544]">
                Step 1: Synthetic Patient Multilingual Check-in
              </h2>
              <p className="text-xs text-slate-500">
                Enter synthetic patient details and visit reason in English,
                Hindi, or Hinglish
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              Load synthetic sample:
            </span>
            {LANGUAGES.map((lang) => (
              <button
                key={lang.value}
                type="button"
                onClick={() => loadSample(lang.value)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-300 text-[#0f2544] text-xs font-semibold transition-colors cursor-pointer"
              >
                {lang.value}
              </button>
            ))}
          </div>
        </div>

        {/* Language Selector Pills */}
        <div className="space-y-1.5">
          <span className="block text-sm font-medium text-[#0f2544]">
            Patient Input Language
          </span>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((lang) => {
              const active = form.preferredLanguage === lang.value;
              return (
                <button
                  key={lang.value}
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      preferredLanguage: lang.value,
                    }))
                  }
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0f2544] text-white border-[#0f2544]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400'
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            label="Full Name (Synthetic)"
            htmlFor="intake-name"
            required
            error={formErrors.fullName}
          >
            <TextInput
              id="intake-name"
              placeholder="e.g., Kavita Sharma (Synthetic)"
              value={form.fullName}
              onChange={handleFieldChange('fullName')}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Age"
              htmlFor="intake-age"
              required
              error={formErrors.age}
            >
              <TextInput
                id="intake-age"
                type="number"
                min="0"
                max="120"
                placeholder="45"
                value={form.age}
                onChange={handleFieldChange('age')}
              />
            </FormField>

            <FormField label="Gender" htmlFor="intake-gender">
              <SelectInput
                id="intake-gender"
                value={form.gender}
                onChange={handleFieldChange('gender')}
                options={['Female', 'Male', 'Non-binary', 'Prefer not to say']}
              />
            </FormField>
          </div>

          <FormField
            label="Phone (Synthetic)"
            htmlFor="intake-phone"
            required
            error={formErrors.phone}
          >
            <TextInput
              id="intake-phone"
              placeholder="(555) 018-4410"
              value={form.phone}
              onChange={handleFieldChange('phone')}
            />
          </FormField>

          <FormField label="Email (Synthetic)" htmlFor="intake-email">
            <TextInput
              id="intake-email"
              type="email"
              placeholder="patient@synthetic-demo.org"
              value={form.email}
              onChange={handleFieldChange('email')}
            />
          </FormField>

          <FormField label="Preferred Desk / Department" htmlFor="intake-dept">
            <SelectInput
              id="intake-dept"
              value={form.departmentPreference}
              onChange={handleFieldChange('departmentPreference')}
              options={DEPARTMENTS}
            />
          </FormField>
        </div>

        <FormField
          label={`Administrative Visit Reason (${form.preferredLanguage})`}
          htmlFor="intake-reason"
          required
          error={formErrors.originalVisitReason}
          hint="Describe check-in, document drop-off, referral, or appointment scheduling need in English, Hindi, or Hinglish."
        >
          <TextArea
            id="intake-reason"
            rows={3}
            placeholder={
              form.preferredLanguage === 'Hindi'
                ? 'उदाहरण: मुझे अपने अपॉइंटमेंट और रेफरल पेपर की जानकारी जमा करनी है।'
                : form.preferredLanguage === 'Hinglish'
                ? 'Example: Mujhe apna referral letter submit karna hai aur follow-up slot confirm karna hai.'
                : 'Example: Checking in to submit referral paperwork and confirm next week appointment.'
            }
            value={form.originalVisitReason}
            onChange={handleFieldChange('originalVisitReason')}
          />
        </FormField>

        {draftError && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-rose-800">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{draftError}</span>
            </div>
            <SecondaryButton
              type="button"
              onClick={handleOpenManualDraft}
              className="shrink-0 py-1.5 px-3 text-xs"
            >
              Open Manual Draft Instead
            </SecondaryButton>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <SecondaryButton
            type="button"
            onClick={() => {
              setForm(INITIAL_FORM);
              setFormErrors({});
              setDraftError(null);
            }}
          >
            Clear Form
          </SecondaryButton>
          <TealButton type="submit" disabled={draftLoading}>
            {draftLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating AI Draft...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Administrative Draft</span>
              </>
            )}
          </TealButton>
        </div>
      </form>

      {/* Step 2: Side-by-Side Original Input + Unapproved AI Draft Review */}
      {draft && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <FileEdit className="w-5 h-5 text-[#0f2544]" />
              <h2 className="text-base font-bold text-[#0f2544]">
                Step 2: Staff Review — Original Response vs. Unapproved AI Draft
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
              UNAPPROVED DRAFT • STAFF VERIFICATION REQUIRED
            </span>
          </div>

          {draft.staffAttentionNote && (
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Staff Manual Review Alert</p>
                <p>{draft.staffAttentionNote}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Preserved Original Patient Response */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                    Preserved Original Input
                  </span>
                  <h3 className="text-sm font-bold text-[#0f2544] mt-0.5">
                    {form.fullName} (Synthetic)
                  </h3>
                </div>
                <StatusBadge label={draft.detectedLanguage} variant="navy" />
              </div>

              <div className="rounded-xl bg-[#f4f7fb] border border-slate-200 p-4 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                {draft.originalVisitReason}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 bg-slate-50 rounded-lg p-3 border border-slate-100">
                <div>
                  <span className="text-slate-400 block">Selected Language</span>
                  <span className="font-semibold text-[#0f2544]">
                    {draft.preferredLanguage}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Generator</span>
                  <span className="font-semibold text-[#0f2544]">
                    {draft.modelUsed}
                  </span>
                </div>
              </div>

              {draft.missingInfoPrompts?.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#0f2544]">
                    Suggested Desk Follow-up Questions
                  </p>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {draft.missingInfoPrompts.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Editable Unapproved Draft */}
            <div className="bg-white border-2 border-amber-300 rounded-xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                    Editable Unapproved Draft
                  </span>
                  <h3 className="text-sm font-bold text-[#0f2544] mt-0.5">
                    Structured Administrative Summary
                  </h3>
                </div>
                <StatusBadge label="Pending Review" />
              </div>

              <FormField
                label="Administrative English Summary"
                htmlFor="draft-summary"
                required
              >
                <TextArea
                  id="draft-summary"
                  rows={3}
                  value={draft.editedSummary}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      editedSummary: e.target.value,
                    }))
                  }
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField
                  label="Administrative Category"
                  htmlFor="draft-category"
                >
                  <TextInput
                    id="draft-category"
                    value={draft.editedCategory}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        editedCategory: e.target.value,
                      }))
                    }
                  />
                </FormField>

                <FormField label="Assigned Department" htmlFor="draft-dept">
                  <SelectInput
                    id="draft-dept"
                    value={draft.editedDepartment}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        editedDepartment: e.target.value,
                      }))
                    }
                    options={DEPARTMENTS}
                  />
                </FormField>
              </div>

              <FormField label="Routing Note" htmlFor="draft-routing">
                <TextInput
                  id="draft-routing"
                  value={draft.editedRoutingNote}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      editedRoutingNote: e.target.value,
                    }))
                  }
                />
              </FormField>

              <FormField
                label="Key Administrative Points (One per line)"
                htmlFor="draft-points"
              >
                <TextArea
                  id="draft-points"
                  rows={3}
                  value={draft.editedKeyPointsText}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      editedKeyPointsText: e.target.value,
                    }))
                  }
                />
              </FormField>

              {saveError && (
                <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-slate-500">
                  Approving as: <strong>{staffUser.role} {staffUser.name}</strong>
                </span>
                <div className="flex items-center gap-2.5">
                  <SecondaryButton
                    type="button"
                    onClick={handleRejectDraft}
                    disabled={saving}
                    className="border-rose-200 text-rose-700 hover:bg-rose-50"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject Draft</span>
                  </SecondaryButton>
                  <PrimaryButton
                    type="button"
                    onClick={handleApproveAndSave}
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-teal-300" />
                        <span>Approve & Save to Supabase</span>
                      </>
                    )}
                  </PrimaryButton>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
