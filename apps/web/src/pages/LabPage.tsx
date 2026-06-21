import { Card, CardContent, Stack, Button, TextField, Typography } from '@mui/material';
import { PageHeader } from '../components/Page';
export function LabPage() { return <><PageHeader title="Lab Management" subtitle="Orders, samples, results, approvals, chain of custody, and PDF reports."/><Card><CardContent><Stack spacing={2}><Typography>Operational workspace for lab management.</Typography><TextField label="Search / filter"/><Button variant="contained">Create record</Button></Stack></CardContent></Card></>; }
