import { Box, Card, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) { return <Box sx={{ mb: 3 }}><Typography variant="h4" fontWeight={800}>{title}</Typography>{subtitle && <Typography color="text.secondary">{subtitle}</Typography>}</Box>; }
export function StatCard({ label, value, helper }: { label: string; value: string | number; helper?: string }) { return <Card><CardContent><Typography color="text.secondary" variant="body2">{label}</Typography><Typography variant="h4" fontWeight={800}>{value}</Typography>{helper && <Typography color="text.secondary" variant="caption">{helper}</Typography>}</CardContent></Card>; }
export { Grid };
