import { CheckCircle2, FileText, Sparkles } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function CoordinationBriefCard({ brief, onToggleApprove }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-[#0f2544] text-teal-300 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-[#0f2544]">
                {brief.patientName}
              </h3>
              <span className="text-xs font-medium text-slate-500">
                ({brief.patientId})
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {brief.packetType} • {brief.department} • {brief.generatedAt}
            </p>
          </div>
        </div>
        <StatusBadge
          label={brief.staffApproved ? 'Staff Approved' : 'Pending Review'}
        />
      </div>

      <div className="rounded-lg bg-teal-50/70 border border-teal-200/80 px-3.5 py-2.5 text-xs font-medium text-teal-900">
        Routing Suggestion: {brief.routingSuggestion}
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Administrative Organization Summary
        </p>
        <ul className="space-y-1.5 text-xs text-slate-700">
          {brief.summaryBullets.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3 space-y-1">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#0f2544]">
          <FileText className="w-3.5 h-3.5 text-teal-600" />
          <span>Suggested Outreach Draft</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          {brief.followUpDraft}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <span className="text-[11px] text-slate-500">
          {brief.staffApproved
            ? `Verified by ${brief.approvedBy}`
            : 'Requires authorized staff review before sending'}
        </span>
        {onToggleApprove && (
          <button
            type="button"
            onClick={() => onToggleApprove(brief.id)}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              brief.staffApproved
                ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                : 'bg-teal-600 text-white hover:bg-teal-700'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {brief.staffApproved ? 'Revoke Verification' : 'Verify & Approve'}
          </button>
        )}
      </div>
    </div>
  );
}
