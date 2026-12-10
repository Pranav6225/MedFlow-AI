import { useState } from 'react';
import { BellRing, CheckCheck } from 'lucide-react';
import { useMedFlow } from '../context/MedFlowContext';
import ActivityFeed from '../components/ActivityFeed';
import { SecondaryButton } from '../components/FormComponents';

const FILTERS = [
  'All',
  'Unread',
  'Queue Alerts',
  'Appointments',
  'Document Verification',
];

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useMedFlow();
  const [activeFilter, setActiveFilter] = useState('All');

  const unreadCount = notifications.filter((n) => n.unread).length;

  const filtered = notifications.filter((n) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Unread') return n.unread;
    return n.category === activeFilter;
  });

  return (
    <div className="max-w-4xl space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#0f2544] text-teal-300">
            <BellRing className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0f2544]">
              Patient Activity & Coordination Notifications
            </h2>
            <p className="text-xs text-slate-500">
              {unreadCount} unread alert(s) across synthetic check-ins, queues, and
              packet reviews
            </p>
          </div>
        </div>

        <SecondaryButton
          type="button"
          onClick={markAllNotificationsRead}
          disabled={unreadCount === 0}
        >
          <CheckCheck className="w-4 h-4 text-teal-600" />
          <span>Mark all as read</span>
        </SecondaryButton>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setActiveFilter(filter)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeFilter === filter
                ? 'bg-[#0f2544] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <ActivityFeed
          notifications={filtered}
          onMarkRead={markNotificationRead}
        />
      </div>
    </div>
  );
}
