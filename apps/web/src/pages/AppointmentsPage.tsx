import { useQuery } from '@tanstack/react-query';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Card, CardContent } from '@mui/material';
import { endpoints } from '../api/client';
import { PageHeader } from '../components/Page';
export function AppointmentsPage() { const { data } = useQuery({ queryKey: ['appointments'], queryFn: endpoints.appointments }); const events = (data ?? []).map((a: any) => ({ id: a.id, title: `${a.status} ${a.reason ?? ''}`, start: a.startsAt, end: a.endsAt })); return <><PageHeader title="Appointments" subtitle="Scheduling, availability, waitlists, recurring appointments, and calendar operations."/><Card><CardContent><FullCalendar plugins={[dayGridPlugin, interactionPlugin]} initialView="dayGridMonth" events={events} selectable editable height={700}/></CardContent></Card></>; }
