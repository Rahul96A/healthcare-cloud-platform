import { Card, CardContent, Stack, Button, TextField, Typography } from '@mui/material';
import { PageHeader } from '../components/Page';
export function BillingPage() { return <><PageHeader title="Billing" subtitle="Invoices, payments, refunds, revenue reports, taxes, subscriptions, and multi-currency operations."/><Card><CardContent><Stack spacing={2}><Typography>Operational workspace for billing.</Typography><TextField label="Search / filter"/><Button variant="contained">Create record</Button></Stack></CardContent></Card></>; }
