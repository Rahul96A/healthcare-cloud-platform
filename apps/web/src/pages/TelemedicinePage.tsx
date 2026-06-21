import { Card, CardContent, Stack, Button, TextField, Typography } from '@mui/material';
import { PageHeader } from '../components/Page';
export function TelemedicinePage() { return <><PageHeader title="Telemedicine" subtitle="Video visits, chat, screen sharing controls, recordings, doctor notes, and visit summaries."/><Card><CardContent><Stack spacing={2}><Typography>Operational workspace for telemedicine.</Typography><TextField label="Search / filter"/><Button variant="contained">Create record</Button></Stack></CardContent></Card></>; }
