export type ApiMeta = { pagination?: { page: number; pageSize: number; total: number } };
const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';
export class ApiError extends Error { constructor(public status: number, message: string, public body: unknown) { super(message); } }
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('hcloud.token');
  const tenantId = localStorage.getItem('hcloud.tenantId') ?? '00000000-0000-0000-0000-000000000001';
  const res = await fetch(`${baseUrl}${path}`, { ...options, headers: { 'content-type': 'application/json', 'x-tenant-id': tenantId, 'x-roles': localStorage.getItem('hcloud.roles') ?? 'SUPER_ADMIN,DOCTOR', 'x-permissions': localStorage.getItem('hcloud.permissions') ?? 'patient:read,patient:write,ehr:read,ehr:write,prescription:sign,lab:approve,billing:write,claim:submit,admin:manage,audit:read,ai:clinical,security:read', ...(token ? { authorization: `Bearer ${token}` } : {}), ...(options.headers ?? {}) } });
  if (!res.ok) { let body: unknown; try { body = await res.json(); } catch { body = await res.text(); } throw new ApiError(res.status, `API ${res.status}`, body); }
  return res.json() as Promise<T>;
}
export const endpoints = {
  patients: (search = '') => api<any>(`/patients?search=${encodeURIComponent(search)}`),
  patient360: (id: string) => api<any>(`/patients/${id}/360`),
  appointments: () => api<any[]>('/appointments'),
  executive: () => api<any>('/analytics/executive'),
  copilot: (message: string, patientId?: string) => api<any>('/ai/copilot/chat', { method: 'POST', body: JSON.stringify({ message, patientId, role: 'DOCTOR', purposeOfUse: 'treatment', hasPatientConsent: true }) }),
};
