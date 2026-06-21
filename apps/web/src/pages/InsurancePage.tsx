import { Card, CardContent, Stack, Button, TextField, Typography } from '@mui/material';
import { PageHeader } from '../components/Page';
export function InsurancePage() { return <><PageHeader title="Insurance" subtitle="Policies, eligibility, authorizations, claims, adjudication, and coverage verification."/><Card><CardContent><Stack spacing={2}><Typography>Operational workspace for insurance.</Typography><TextField label="Search / filter"/><Button variant="contained">Create record</Button></Stack></CardContent></Card></>; }
