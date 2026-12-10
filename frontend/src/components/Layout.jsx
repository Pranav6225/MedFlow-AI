import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const ROUTE_META = {
  '/dashboard': {
    title: 'Care Coordination Overview',
    subtitle: 'Hospital intake statistics, queue flow, AI coordination status, and recent activity',
  },
  '/intake': {
    title: 'Multilingual AI Patient Intake',
    subtitle: 'English, Hindi & Hinglish administrative check-in with mandatory staff verification',
  },
  '/patients': {
    title: 'Patient Management',
    subtitle: 'Synthetic patient directory, intake status, and staff-verified administrative packets',
  },
  '/appointments': {
    title: 'Appointment Scheduling',
    subtitle: 'Manage coordinator desk slots, synthetic bookings, and arrival confirmations',
  },
  '/ai-coordination': {
    title: 'AI Patient Coordination Panel',
    subtitle: 'AI-assisted administrative routing & outreach drafting with mandatory staff sign-off',
  },
  '/notifications': {
    title: 'Patient Activity & Notifications',
    subtitle: 'Real-time synthetic check-ins, scheduling updates, and document verification alerts',
  },
  '/registration': {
    title: 'Patient Registration',
    subtitle: 'Register synthetic patient check-ins and assign department queues',
  },
  '/queue': {
    title: 'Hospital Patient Queue',
    subtitle: 'Manage department waitlists, desk assignments, and coordination stages',
  },
  '/records': {
    title: 'Document Packets & Records',
    subtitle: 'Review AI-organized administrative packets with mandatory staff verification',
  },
  '/follow-ups': {
    title: 'Follow-up Management',
    subtitle: 'Track post-visit outreach reminders, arrival confirmations, and callbacks',
  },
  '/analytics': {
    title: 'Operations Analytics',
    subtitle: 'Department wait-time trends, intake throughput, and verification metrics',
  },
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const meta = ROUTE_META[pathname] || ROUTE_META['/dashboard'];

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          title={meta.title}
          subtitle={meta.subtitle}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 py-3 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <span className="font-medium text-[#0f2544]">
            MedFlow AI — Hospital Care Coordination SaaS (Hackathon Demo)
          </span>
          <span>
            Coordination support only • Does not diagnose diseases or replace doctors • Synthetic data
          </span>
        </footer>
      </div>
    </div>
  );
}
