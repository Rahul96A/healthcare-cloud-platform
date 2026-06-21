import { create } from 'zustand';
type AuthState = { token?: string; tenantId: string; user?: { name: string; role: string }; login: (token: string, tenantId: string) => void; logout: () => void; };
export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('hcloud.token') ?? undefined,
  tenantId: localStorage.getItem('hcloud.tenantId') ?? '00000000-0000-0000-0000-000000000001',
  user: { name: 'Dr. Avery Patel', role: 'Chief Medical Officer' },
  login: (token, tenantId) => { localStorage.setItem('hcloud.token', token); localStorage.setItem('hcloud.tenantId', tenantId); set({ token, tenantId }); },
  logout: () => { localStorage.removeItem('hcloud.token'); set({ token: undefined }); },
}));
