import { Card, CardContent, Stack, Button, TextField, Typography } from '@mui/material';
import { PageHeader } from '../components/Page';
export function SecurityPage() { return <><PageHeader title="Security Dashboard" subtitle="Threat events, audit logs, PHI access, break-glass reviews, and compliance controls."/><Card><CardContent><Stack spacing={2}><Typography>Operational workspace for security dashboard.</Typography><TextField label="Search / filter"/><Button variant="contained">Create record</Button></Stack></CardContent></Card></>; }
