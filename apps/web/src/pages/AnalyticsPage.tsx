import { Card, CardContent, Stack, Button, TextField, Typography } from '@mui/material';
import { PageHeader } from '../components/Page';
export function AnalyticsPage() { return <><PageHeader title="Analytics" subtitle="Patient, revenue, doctor, operational, predictive, and executive analytics."/><Card><CardContent><Stack spacing={2}><Typography>Operational workspace for analytics.</Typography><TextField label="Search / filter"/><Button variant="contained">Create record</Button></Stack></CardContent></Card></>; }
