const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') ||
  'http://localhost:5000';

/**
 * Performs an HTTP request against the configured MedFlow AI backend API.
 * Handles timeouts, non-JSON responses, and network errors gracefully.
 */
export async function apiRequest(path, options = {}) {
  const { timeoutMs = 5000, headers = {}, ...restOptions } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  try {
    const response = await fetch(url, {
      ...restOptions,
      headers: {
        Accept: 'application/json',
        ...headers,
      },
      signal: controller.signal,
    });

    let payload = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      payload = await response.json();
    }

    if (!response.ok) {
      const message =
        payload?.error?.message ||
        payload?.message ||
        `Backend responded with status ${response.status}`;
      throw new Error(message);
    }

    return payload;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(`Request timed out connecting to ${API_BASE_URL}`);
    }
    if (error instanceof TypeError) {
      throw new Error(`Unable to reach backend at ${API_BASE_URL}`);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function fetchBackendHealth() {
  return apiRequest('/api/health');
}

export function fetchPatients() {
  return apiRequest('/api/patients');
}

export function fetchPatientById(id) {
  return apiRequest(`/api/patients/${encodeURIComponent(id)}`);
}

export function fetchAppointments() {
  return apiRequest('/api/appointments');
}

export function fetchQueueTokens() {
  return apiRequest('/api/queue');
}

export function fetchCoordinationRecords() {
  return apiRequest('/api/coordination');
}

export function fetchFollowUps() {
  return apiRequest('/api/follow-ups');
}

export function createIntakeDraft(payload) {
  return apiRequest('/api/intake/draft', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    timeoutMs: 20000,
  });
}

export function saveApprovedIntake(payload) {
  return apiRequest('/api/intake/approve', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    timeoutMs: 15000,
  });
}

export { API_BASE_URL };
