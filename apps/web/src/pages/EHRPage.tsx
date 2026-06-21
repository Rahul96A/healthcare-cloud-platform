import { Card, CardContent, Stack, Button, TextField, Typography } from '@mui/material';
import { PageHeader } from '../components/Page';
export function EHRPage() { return <><PageHeader title="EHR Workspace" subtitle="Encounters, notes, diagnoses, prescriptions, care plans, discharge summaries, and audit trail."/><Card><CardContent><Stack spacing={2}><Typography>Operational workspace for ehr workspace.</Typography><TextField label="Search / filter"/><Button variant="contained">Create record</Button></Stack></CardContent></Card></>; }
