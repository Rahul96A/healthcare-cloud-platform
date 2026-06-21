import { Card, CardContent, Stack, Button, TextField, Typography } from '@mui/material';
import { PageHeader } from '../components/Page';
export function AdminPage() { return <><PageHeader title="Enterprise Admin" subtitle="Users, roles, facilities, tenants, feature flags, security, audit, and tenant configuration."/><Card><CardContent><Stack spacing={2}><Typography>Operational workspace for enterprise admin.</Typography><TextField label="Search / filter"/><Button variant="contained">Create record</Button></Stack></CardContent></Card></>; }
