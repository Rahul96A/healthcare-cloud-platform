import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AgGridReact } from 'ag-grid-react';
import { LicenseManager } from 'ag-grid-enterprise';
import { Box, Button, Card, CardContent, TextField } from '@mui/material';
import { endpoints } from '../api/client';
import { PageHeader } from '../components/Page';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';
LicenseManager.setLicenseKey(import.meta.env.VITE_AG_GRID_LICENSE_KEY ?? '');
export function PatientsPage() { const [search, setSearch] = useState(''); const nav = useNavigate(); const { data, refetch, isLoading } = useQuery({ queryKey: ['patients', search], queryFn: () => endpoints.patients(search) }); const columns = useMemo(() => [{ field: 'mrn', headerName: 'MRN' }, { field: 'firstName' }, { field: 'lastName' }, { field: 'gender' }, { field: 'dateOfBirth' }, { field: 'status' }], []); return <><PageHeader title="Patients" subtitle="Registration, demographics, clinical alerts, and Patient 360 access."/><Card><CardContent><Box sx={{ display: 'flex', gap: 2, mb: 2 }}><TextField label="Search patients" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') refetch(); }}/><Button variant="contained">Register patient</Button></Box><div className="ag-theme-quartz" style={{ height: 620 }}><AgGridReact rowData={data?.data ?? []} columnDefs={columns as any} pagination loading={isLoading} onRowDoubleClicked={(event) => nav(`/app/patients/${event.data.id}/360`)}/></div></CardContent></Card></>; }
