import http from 'k6/http';
import { check, sleep } from 'k6';
export const options = { vus: 50, duration: '2m', thresholds: { http_req_duration: ['p(95)<800'], http_req_failed: ['rate<0.01'] } };
export default function () { const res = http.get('http://localhost:3000/api/v1/patients?search=smith', { headers: { 'x-tenant-id': '00000000-0000-0000-0000-000000000001', 'x-permissions': 'patient:read', authorization: 'Bearer dev-token' } }); check(res, { 'status is 200': (r) => r.status === 200 }); sleep(1); }
