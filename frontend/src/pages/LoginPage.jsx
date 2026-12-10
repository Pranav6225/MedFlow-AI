import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useMedFlow } from '../context/MedFlowContext';
import {
  FormField,
  PrimaryButton,
  SelectInput,
  TextInput,
} from '../components/FormComponents';

export default function LoginPage() {
  const { login } = useMedFlow();
  const navigate = useNavigate();

  const [name, setName] = useState('Maya Chen');
  const [email, setEmail] = useState('m.chen@medflow-demo.org');
  const [role, setRole] = useState('Care Coordinator');
  const [passcode, setPasscode] = useState('demo-staff-2026');

  const handleSubmit = (e) => {
    e.preventDefault();
    login({ name, email, role });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full mx-auto grid grid-cols-1 lg:grid-cols-2 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Left Navy-Blue Brand Panel */}
        <div className="bg-gradient-to-br from-[#08172e] via-[#0f2544] to-[#134e5e] p-8 text-white flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center text-[#08172e]">
                <Activity className="w-6 h-6 stroke-[2.4]" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">MedFlow AI</h1>
                <p className="text-xs text-teal-300">
                  Hospital Care Coordination Suite
                </p>
              </div>
            </div>

            <h2 className="mt-8 text-2xl font-bold leading-snug">
              Streamlined intake, scheduling, and AI-assisted patient coordination.
            </h2>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              Manage synthetic patient check-ins, department queues, appointment
              slots, administrative document organization, and staff follow-ups in one
              modern workspace.
            </p>
          </div>

          <div className="mt-8 rounded-xl bg-white/8 border border-teal-400/25 p-4 text-xs space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-teal-300">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Safety & Synthetic Demo Notice</span>
            </div>
            <p className="text-slate-200 leading-relaxed">
              Frontend coordination demo using synthetic patient data only. Does not
              diagnose diseases, prescribe treatments, or replace clinicians.
            </p>
          </div>
        </div>

        {/* Right Staff Sign-In Form */}
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-800 border border-teal-200">
              <UserCheck className="w-3.5 h-3.5 text-teal-600" />
              Authorized Staff Portal (Demo)
            </span>
            <h3 className="mt-3 text-xl font-bold text-[#0f2544]">
              Sign in to Coordination Desk
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Use the pre-filled synthetic staff profile or customize your role.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Staff Name" htmlFor="staff-name" required>
              <TextInput
                id="staff-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </FormField>

            <FormField label="Hospital Email" htmlFor="staff-email" required>
              <TextInput
                id="staff-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </FormField>

            <FormField label="Staff Role" htmlFor="staff-role">
              <SelectInput
                id="staff-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                options={[
                  'Care Coordinator',
                  'Front Desk Lead',
                  'Nurse Coordinator',
                  'Operations Supervisor',
                ]}
              />
            </FormField>

            <FormField
              label="Demo Access Key"
              htmlFor="staff-passcode"
              hint="Frontend-only demo mode — existing backend untouched."
            >
              <div className="relative">
                <TextInput
                  id="staff-passcode"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                />
                <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
              </div>
            </FormField>

            <PrimaryButton type="submit" className="w-full mt-2">
              <span>Enter Coordination Workspace</span>
              <ArrowRight className="w-4 h-4 text-teal-300" />
            </PrimaryButton>
          </form>
        </div>
      </div>
    </div>
  );
}
