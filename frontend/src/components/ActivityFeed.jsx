import { useNavigate } from 'react-router-dom';
import { Bell, CalendarClock, CheckCircle2, FileCheck2, ListOrdered } from 'lucide-react';

const CATEGORY_ICON = {
  'Document Verification': FileCheck2,
  'Queue Alerts': ListOrdered,
  Appointments: CalendarClock,
};

export default function ActivityFeed({ notifications, onMarkRead, limit }) {
  const navigate = useNavigate();
  const visible = limit ? notifications.slice(0, limit) : notifications;

  return (
    <div className="divide-y divide-slate-100">
      {visible.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          No patient coordination alerts match this filter.
        </p>
      ) : (
        visible.map((item) => {
          const Icon = CATEGORY_ICON[item.category] || Bell;
          return (
            <div
              key={item.id}
              className={`p-4 flex items-start justify-between gap-3 transition-colors ${
                item.unread ? 'bg-teal-50/35' : 'bg-white'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                    item.unread
                      ? 'bg-[#0f2544] text-teal-300'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                      {item.category}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {item.timestamp}
                    </span>
                    {item.unread && (
                      <span className="w-2 h-2 rounded-full bg-teal-500" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onMarkRead?.(item.id);
                      navigate(item.targetRoute);
                    }}
                    className="mt-0.5 text-left text-sm font-semibold text-[#0f2544] hover:text-teal-700 transition-colors cursor-pointer"
                  >
                    {item.title}
                  </button>
                  <p className="mt-0.5 text-xs text-slate-600">{item.detail}</p>
                </div>
              </div>

              {item.unread && onMarkRead && (
                <button
                  type="button"
                  onClick={() => onMarkRead(item.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-medium text-slate-600 hover:bg-slate-50 shrink-0 cursor-pointer"
                >
                  <CheckCircle2 className="w-3 h-3 text-teal-600" />
                  Mark read
                </button>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
