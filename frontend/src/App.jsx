import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MedFlowProvider } from './context/MedFlowContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PatientManagementPage from './pages/PatientManagementPage';
import AppointmentsPage from './pages/AppointmentsPage';
import AICoordinationPage from './pages/AICoordinationPage';
import NotificationsPage from './pages/NotificationsPage';
import PatientRegistrationPage from './pages/PatientRegistrationPage';
import PatientIntakePage from './pages/PatientIntakePage';
import PatientQueuePage from './pages/PatientQueuePage';
import PatientRecordsPage from './pages/PatientRecordsPage';
import FollowUpManagementPage from './pages/FollowUpManagementPage';
import AnalyticsPage from './pages/AnalyticsPage';

export default function App() {
  return (
    <MedFlowProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/intake" element={<PatientIntakePage />} />
            <Route path="/patients" element={<PatientManagementPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/ai-coordination" element={<AICoordinationPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/registration" element={<PatientRegistrationPage />} />
            <Route path="/queue" element={<PatientQueuePage />} />
            <Route path="/records" element={<PatientRecordsPage />} />
            <Route path="/follow-ups" element={<FollowUpManagementPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </MedFlowProvider>
  );
}
