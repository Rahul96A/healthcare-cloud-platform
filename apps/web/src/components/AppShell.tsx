import { Outlet, Link as RouterLink, useLocation } from 'react-router-dom';
import { AppBar, Box, CssBaseline, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography, Chip } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import ScienceIcon from '@mui/icons-material/Science';
import LocalPharmacyIcon from '@mui/icons-material/LocalPharmacy';
import PaymentsIcon from '@mui/icons-material/Payments';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
const nav = [
  ['Dashboard','/app/dashboard',<DashboardIcon/>], ['Patients','/app/patients',<PeopleIcon/>], ['Appointments','/app/appointments',<CalendarMonthIcon/>], ['EHR','/app/ehr',<MedicalServicesIcon/>], ['Lab','/app/lab',<ScienceIcon/>], ['Pharmacy','/app/pharmacy',<LocalPharmacyIcon/>], ['Billing','/app/billing',<PaymentsIcon/>], ['Insurance','/app/insurance',<VerifiedUserIcon/>], ['AI Copilot','/app/ai',<AutoAwesomeIcon/>], ['Admin','/app/admin',<AdminPanelSettingsIcon/>]
] as const;
export function AppShell() { const location = useLocation(); return <Box sx={{ display: 'flex', minHeight: '100vh' }}><CssBaseline/><AppBar position="fixed" sx={{ zIndex: 1400 }}><Toolbar><Typography variant="h6" sx={{ flexGrow: 1 }}>Healthcare Cloud Platform</Typography><Chip color="secondary" label="Enterprise SaaS"/></Toolbar></AppBar><Drawer variant="permanent" sx={{ width: 260, flexShrink: 0, [`& .MuiDrawer-paper`]: { width: 260, boxSizing: 'border-box' } }}><Toolbar/><List>{nav.map(([label,to,icon]) => <ListItemButton key={to} component={RouterLink} to={to} selected={location.pathname.startsWith(to)}><ListItemIcon>{icon}</ListItemIcon><ListItemText primary={label}/></ListItemButton>)}</List></Drawer><Box component="main" sx={{ flexGrow: 1, p: 3 }}><Toolbar/><Outlet/></Box></Box>; }
