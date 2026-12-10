export default function StatCard({
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  accent = 'navy',
}) {
  const accentStyles =
    accent === 'teal'
      ? 'bg-teal-50 text-teal-700 border-teal-200/80'
      : 'bg-[#0f2544]/8 text-[#0f2544] border-[#0f2544]/15';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:border-teal-300 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#0f2544] tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-xl border ${accentStyles}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {(subtitle || trend) && (
        <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs">
          {trend && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md font-semibold bg-teal-50 text-teal-700 border border-teal-200/70">
              {trend}
            </span>
          )}
          {subtitle && <span className="text-slate-500 truncate">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
