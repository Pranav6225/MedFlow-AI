import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { INITIAL_NOTIFICATIONS } from '../data/syntheticData';
import {
  createIntakeDraft,
  fetchAppointments,
  fetchBackendHealth,
  fetchCoordinationRecords,
  fetchFollowUps,
  fetchPatients,
  fetchQueueTokens,
  saveApprovedIntake,
} from '../services/apiClient';
import {
  mapAppointmentFromApi,
  mapCoordinationFromApi,
  mapFollowUpFromApi,
  mapPatientFromApi,
  mapQueueFromApi,
} from '../utils/mappers';

const MedFlowContext = createContext(null);

const INITIAL_MODULE_STATES = {
  patients: { loading: true, error: null },
  appointments: { loading: true, error: null },
  queue: { loading: true, error: null },
  coordination: { loading: true, error: null },
  followUps: { loading: true, error: null },
};

export function MedFlowProvider({ children }) {
  const [staffUser, setStaffUser] = useState({
    name: 'Maya Chen',
    role: 'Care Coordinator',
    email: 'm.chen@medflow-demo.org',
    department: 'Central Intake & Coordination',
    signedIn: true,
  });

  const [patients, setPatients] = useState([]);
  const [queue, setQueue] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [coordinationBriefs, setCoordinationBriefs] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [moduleStates, setModuleStates] = useState(INITIAL_MODULE_STATES);

  const [backendHealth, setBackendHealth] = useState({
    status: 'loading',
    data: null,
    error: null,
    lastChecked: null,
  });

  const setModuleState = useCallback((key, nextState) => {
    setModuleStates((prev) => ({
      ...prev,
      [key]: nextState,
    }));
  }, []);

  const checkBackendHealth = useCallback(async () => {
    setBackendHealth((prev) => ({
      ...prev,
      status: 'loading',
      error: null,
    }));

    try {
      const data = await fetchBackendHealth();
      setBackendHealth({
        status: 'connected',
        data,
        error: null,
        lastChecked: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
    } catch (err) {
      setBackendHealth({
        status: 'error',
        data: null,
        error: err.message || 'Unable to connect to backend API.',
        lastChecked: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
    }
  }, []);

  const reloadPatientsAndCoordination = useCallback(async () => {
    setModuleState('patients', { loading: true, error: null });
    setModuleState('coordination', { loading: true, error: null });

    const [patientsRes, coordRes] = await Promise.allSettled([
      fetchPatients(),
      fetchCoordinationRecords(),
    ]);

    const coordRows =
      coordRes.status === 'fulfilled' && Array.isArray(coordRes.value?.data)
        ? coordRes.value.data
        : [];

    if (coordRes.status === 'fulfilled') {
      setCoordinationBriefs(coordRows.map(mapCoordinationFromApi));
      setModuleState('coordination', { loading: false, error: null });
    } else {
      setCoordinationBriefs([]);
      setModuleState('coordination', {
        loading: false,
        error: coordRes.reason?.message || 'Failed to load coordination records.',
      });
    }

    if (patientsRes.status === 'fulfilled') {
      const patientRows = Array.isArray(patientsRes.value?.data)
        ? patientsRes.value.data
        : [];
      setPatients(patientRows.map((row) => mapPatientFromApi(row, coordRows)));
      setModuleState('patients', { loading: false, error: null });
    } else {
      setPatients([]);
      setModuleState('patients', {
        loading: false,
        error: patientsRes.reason?.message || 'Failed to load synthetic patients.',
      });
    }
  }, [setModuleState]);

  const reloadAppointments = useCallback(async () => {
    setModuleState('appointments', { loading: true, error: null });
    try {
      const payload = await fetchAppointments();
      const rows = Array.isArray(payload?.data) ? payload.data : [];
      setAppointments(rows.map(mapAppointmentFromApi));
      setModuleState('appointments', { loading: false, error: null });
    } catch (err) {
      setAppointments([]);
      setModuleState('appointments', {
        loading: false,
        error: err.message || 'Failed to load appointments.',
      });
    }
  }, [setModuleState]);

  const reloadQueue = useCallback(async () => {
    setModuleState('queue', { loading: true, error: null });
    try {
      const payload = await fetchQueueTokens();
      const rows = Array.isArray(payload?.data) ? payload.data : [];
      setQueue(rows.map(mapQueueFromApi));
      setModuleState('queue', { loading: false, error: null });
    } catch (err) {
      setQueue([]);
      setModuleState('queue', {
        loading: false,
        error: err.message || 'Failed to load queue tokens.',
      });
    }
  }, [setModuleState]);

  const reloadFollowUps = useCallback(async () => {
    setModuleState('followUps', { loading: true, error: null });
    try {
      const payload = await fetchFollowUps();
      const rows = Array.isArray(payload?.data) ? payload.data : [];
      setFollowUps(rows.map(mapFollowUpFromApi));
      setModuleState('followUps', { loading: false, error: null });
    } catch (err) {
      setFollowUps([]);
      setModuleState('followUps', {
        loading: false,
        error: err.message || 'Failed to load follow-ups.',
      });
    }
  }, [setModuleState]);

  const refreshAllData = useCallback(async () => {
    await Promise.all([
      checkBackendHealth(),
      reloadPatientsAndCoordination(),
      reloadAppointments(),
      reloadQueue(),
      reloadFollowUps(),
    ]);
  }, [
    checkBackendHealth,
    reloadPatientsAndCoordination,
    reloadAppointments,
    reloadQueue,
    reloadFollowUps,
  ]);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  const pushNotification = ({ category, title, detail, targetRoute = '/dashboard' }) => {
    const newNotification = {
      id: `NOTIF-${600 + Date.now().toString().slice(-4)}`,
      category,
      title,
      detail,
      timestamp: 'Just now',
      unread: true,
      targetRoute,
    };
    setNotifications((prev) => [newNotification, ...prev]);
  };

  const login = ({ name, role, email }) => {
    setStaffUser({
      name: name || 'Maya Chen',
      role: role || 'Care Coordinator',
      email: email || 'm.chen@medflow-demo.org',
      department: 'Central Intake & Coordination',
      signedIn: true,
    });
  };

  const logout = () => {
    setStaffUser((prev) => ({ ...prev, signedIn: false }));
  };

  const registerPatient = (formValues) => {
    const nextNumber = 1001 + patients.length;
    const patientId = `SYN-${nextNumber}`;
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newPatient = {
      id: patientId,
      name: formValues.name.trim(),
      age: Number(formValues.age),
      gender: formValues.gender,
      phone: formValues.phone.trim(),
      email: formValues.email?.trim() || `${patientId.toLowerCase()}@synthetic-demo.org`,
      department: formValues.department,
      visitReason: formValues.visitReason.trim(),
      registeredAt: nowTime,
      intakeStatus: 'Pending Review',
      coordinationStage: 'Awaiting Staff Sign-off',
      documents: formValues.documentTitle
        ? [
            {
              id: `DOC-${900 + patients.length + 1}`,
              title: formValues.documentTitle.trim(),
              category: formValues.documentCategory || 'Intake Form',
              uploadedAt: nowTime,
              aiOrganizationNote:
                'Uploaded intake packet queued for administrative indexing. Pending authorized staff verification.',
              staffVerified: false,
              verifiedBy: null,
            },
          ]
        : [],
    };

    const deptPrefix = formValues.department.charAt(0).toUpperCase();
    const newQueueItem = {
      id: `Q-${201 + queue.length}`,
      token: `${deptPrefix}-${110 + queue.length}`,
      patientId,
      patientName: newPatient.name,
      department: formValues.department,
      priority: formValues.priority || 'Routine',
      desk: 'Intake Desk 1',
      checkInTime: nowTime,
      estimatedWaitMin: formValues.priority === 'Priority' ? 5 : 15,
      status: 'Waiting',
    };

    setPatients((prev) => [newPatient, ...prev]);
    setQueue((prev) => [newQueueItem, ...prev]);

    pushNotification({
      category: 'Queue Alerts',
      title: `New check-in: ${newPatient.name} (${patientId})`,
      detail: `Token ${newQueueItem.token} routed to ${formValues.department}.`,
      targetRoute: '/queue',
    });

    return { patient: newPatient, queueItem: newQueueItem };
  };

  const updateQueueStatus = (queueId, nextStatus) => {
    const target = queue.find((item) => item.id === queueId);
    setQueue((prev) =>
      prev.map((item) =>
        item.id === queueId
          ? {
              ...item,
              status: nextStatus,
              estimatedWaitMin: nextStatus === 'Completed' ? 0 : item.estimatedWaitMin,
            }
          : item
      )
    );
    if (target) {
      pushNotification({
        category: 'Queue Alerts',
        title: `Token ${target.token} moved to ${nextStatus}`,
        detail: `${target.patientName} updated at ${target.department}.`,
        targetRoute: '/queue',
      });
    }
  };

  const toggleDocumentVerification = (patientId, docId) => {
    setPatients((prev) =>
      prev.map((patient) => {
        if (patient.id !== patientId) return patient;
        const updatedDocs = patient.documents.map((doc) => {
          if (doc.id !== docId) return doc;
          const nextVerified = !doc.staffVerified;
          return {
            ...doc,
            staffVerified: nextVerified,
            verifiedBy: nextVerified ? `${staffUser.role} ${staffUser.name}` : null,
          };
        });
        const allVerified =
          updatedDocs.length > 0 && updatedDocs.every((d) => d.staffVerified);
        return {
          ...patient,
          documents: updatedDocs,
          intakeStatus: allVerified ? 'Verified' : 'Pending Review',
          coordinationStage: allVerified ? 'Ready for Desk' : 'Awaiting Staff Sign-off',
        };
      })
    );
  };

  const scheduleAppointment = (payload) => {
    const matchedPatient = patients.find((p) => p.id === payload.patientId);
    const newAppointment = {
      id: `APT-${401 + appointments.length}`,
      patientId: payload.patientId,
      patientName: matchedPatient?.name || payload.patientName || 'Synthetic Patient',
      department: payload.department,
      coordinator: payload.coordinator,
      date: payload.date,
      timeSlot: payload.timeSlot,
      visitType: payload.visitType.trim(),
      room: payload.room || 'Desk 2',
      status: 'Confirmed',
    };
    setAppointments((prev) => [newAppointment, ...prev]);

    pushNotification({
      category: 'Appointments',
      title: `Appointment scheduled for ${newAppointment.patientName}`,
      detail: `${newAppointment.date} at ${newAppointment.timeSlot} (${newAppointment.department}).`,
      targetRoute: '/appointments',
    });

    return newAppointment;
  };

  const updateAppointmentStatus = (appointmentId, nextStatus) => {
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === appointmentId ? { ...apt, status: nextStatus } : apt
      )
    );
  };

  const generateCoordinationBrief = ({ patientId, packetType, notes }) => {
    const patient = patients.find((p) => p.id === patientId);
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newBrief = {
      id: `AI-${501 + coordinationBriefs.length}`,
      patientId,
      patientName: patient?.name || 'Synthetic Patient',
      department: patient?.department || 'General Intake',
      generatedAt: nowTime,
      packetType: packetType || 'Administrative Intake Packet',
      routingSuggestion: `Route to ${patient?.department || 'General Intake'} • Coordinator Desk`,
      summaryBullets: [
        `Organized ${packetType || 'intake packet'} metadata for ${patient?.name || patientId}.`,
        notes?.trim()
          ? `Staff intake context indexed: "${notes.trim()}".`
          : 'Verified synthetic registration timestamp and desk assignment.',
        'Flagged for human coordinator confirmation before scheduling outreach.',
      ],
      followUpDraft: `Hello ${patient?.name || 'Patient'} (Synthetic), our ${
        patient?.department || 'Care Coordination'
      } desk has organized your ${packetType || 'intake packet'} and will confirm your desk window shortly.`,
      staffApproved: false,
      approvedBy: null,
    };

    setCoordinationBriefs((prev) => [newBrief, ...prev]);
    pushNotification({
      category: 'Document Verification',
      title: `AI coordination brief ready for ${newBrief.patientName}`,
      detail: 'Administrative summary & outreach draft awaiting staff sign-off.',
      targetRoute: '/ai-coordination',
    });
    return newBrief;
  };

  const toggleBriefApproval = (briefId) => {
    const target = coordinationBriefs.find((b) => b.id === briefId);
    setCoordinationBriefs((prev) =>
      prev.map((brief) => {
        if (brief.id !== briefId) return brief;
        const nextApproved = !brief.staffApproved;
        return {
          ...brief,
          staffApproved: nextApproved,
          approvedBy: nextApproved ? `${staffUser.role} ${staffUser.name}` : null,
        };
      })
    );
    if (target && !target.staffApproved) {
      pushNotification({
        category: 'Document Verification',
        title: `Coordination brief approved for ${target.patientName}`,
        detail: `Verified by ${staffUser.role} ${staffUser.name}.`,
        targetRoute: '/ai-coordination',
      });
    }
  };

  const updateFollowUpStatus = (followUpId, nextStatus) => {
    setFollowUps((prev) =>
      prev.map((item) =>
        item.id === followUpId ? { ...item, status: nextStatus } : item
      )
    );
  };

  const addFollowUp = (payload) => {
    const newItem = {
      id: `FU-${301 + followUps.length}`,
      patientId: payload.patientId,
      patientName: payload.patientName,
      department: payload.department,
      dueDate: payload.dueDate,
      channel: payload.channel,
      taskSummary: payload.taskSummary.trim(),
      assignedTo: `${staffUser.role} ${staffUser.name}`,
      status: 'Pending',
    };
    setFollowUps((prev) => [newItem, ...prev]);
    return newItem;
  };

  const markNotificationRead = (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, unread: false } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const requestIntakeDraft = async (payload) => {
    const response = await createIntakeDraft(payload);
    return response?.data;
  };

  const approveAndSaveIntake = async (payload) => {
    const response = await saveApprovedIntake({
      ...payload,
      staffApproved: true,
      reviewedBy: `${staffUser.role} ${staffUser.name}`,
    });
    await reloadPatientsAndCoordination();
    const savedPatient = response?.data?.patient;
    if (savedPatient) {
      pushNotification({
        category: 'Document Verification',
        title: `Approved multilingual intake for ${savedPatient.full_name} (${savedPatient.synthetic_code})`,
        detail: `Saved to Supabase and routed to ${savedPatient.department}.`,
        targetRoute: '/patients',
      });
    }
    return response?.data;
  };

  return (
    <MedFlowContext.Provider
      value={{
        staffUser,
        patients,
        queue,
        appointments,
        coordinationBriefs,
        notifications,
        followUps,
        moduleStates,
        login,
        logout,
        registerPatient,
        updateQueueStatus,
        toggleDocumentVerification,
        scheduleAppointment,
        updateAppointmentStatus,
        generateCoordinationBrief,
        toggleBriefApproval,
        updateFollowUpStatus,
        addFollowUp,
        markNotificationRead,
        markAllNotificationsRead,
        requestIntakeDraft,
        approveAndSaveIntake,
        backendHealth,
        checkBackendHealth,
        reloadPatientsAndCoordination,
        reloadAppointments,
        reloadQueue,
        reloadFollowUps,
        refreshAllData,
      }}
    >
      {children}
    </MedFlowContext.Provider>
  );
}

export function useMedFlow() {
  const ctx = useContext(MedFlowContext);
  if (!ctx) {
    throw new Error('useMedFlow must be used inside MedFlowProvider');
  }
  return ctx;
}
