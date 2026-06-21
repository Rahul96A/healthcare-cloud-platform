import { Card, CardContent, Stack, Button, TextField, Typography } from '@mui/material';
import { PageHeader } from '../components/Page';
export function PharmacyPage() { return <><PageHeader title="Pharmacy" subtitle="Drug catalog, inventory, prescriptions, refills, medication dispensing, and adherence tracking."/><Card><CardContent><Stack spacing={2}><Typography>Operational workspace for pharmacy.</Typography><TextField label="Search / filter"/><Button variant="contained">Create record</Button></Stack></CardContent></Card></>; }
