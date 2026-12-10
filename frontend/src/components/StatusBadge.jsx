const VARIANT_STYLES = {
  teal: 'bg-teal-50 text-teal-800 border-teal-200',
  navy: 'bg-[#0f2544]/10 text-[#0f2544] border-[#0f2544]/20',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

const STATUS_TO_VARIANT = {
  Waiting: 'amber',
  'In Intake': 'navy',
  'With Coordinator': 'teal',
  Completed: 'emerald',
  Verified: 'teal',
  'Staff Approved': 'teal',
  'Pending Review': 'amber',
  'Awaiting Staff Sign-off': 'amber',
  'Ready for Desk': 'teal',
  'Follow-up Scheduled': 'navy',
  Pending: 'amber',
  Confirmed: 'teal',
  Rescheduled: 'slate',
  Cancelled: 'slate',
  Priority: 'amber',
  Scheduled: 'navy',
  Routine: 'slate',
};

export default function StatusBadge({ label, variant }) {
  const resolvedVariant = variant || STATUS_TO_VARIANT[label] || 'slate';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${VARIANT_STYLES[resolvedVariant]}`}
    >
      {label}
    </span>
  );
}
