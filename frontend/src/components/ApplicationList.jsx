import {
  Card,
  CardContent,
  Chip,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { STATUSES } from '../constants';

const INVALID_BG = 'rgba(211, 47, 47, 0.06)';
const DUPLICATE_BG = 'rgba(211, 47, 47, 0.18)';

function EmailCell({ email, isValid }) {
  return (
    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
      <Typography variant="body2" color={isValid ? 'text.primary' : 'error.main'} sx={{ wordBreak: 'break-all' }}>
        {email}
      </Typography>
      {!isValid && (
        <Chip size="small" color="error" variant="outlined" icon={<ErrorOutlineIcon />} label="Invalid" />
      )}
    </Stack>
  );
}

function StatusField({ value, onChange, fullWidth }) {
  return (
    <TextField
      select
      size="small"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Application status"
      sx={{ minWidth: 140 }}
      fullWidth={fullWidth}
    >
      {STATUSES.map((s) => (
        <MenuItem key={s} value={s}>
          {s}
        </MenuItem>
      ))}
    </TextField>
  );
}

function ApplicationCard({ app, onStatusChange, onDelete }) {
  return (
    <Card
      variant="outlined"
      sx={{
        borderColor: app.isDuplicate ? 'error.main' : app.isEmailValid ? 'divider' : 'error.main',
        bgcolor: app.isDuplicate ? DUPLICATE_BG : app.isEmailValid ? 'background.paper' : INVALID_BG,
      }}
    >
      <CardContent>
        <Stack spacing={1.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
            <Typography fontWeight={700}>{app.name}</Typography>
            <Tooltip title="Delete">
              <IconButton size="small" color="error" aria-label="Delete record" onClick={() => onDelete(app._id)}>
                <DeleteOutlineIcon />
              </IconButton>
            </Tooltip>
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {app.role} · {app.city}
          </Typography>
          {app.isDuplicate && <Chip size="small" color="error" label="Duplicate" sx={{ alignSelf: 'flex-start' }} />}
          <EmailCell email={app.email} isValid={app.isEmailValid} />
          <StatusField value={app.status} onChange={(s) => onStatusChange(app._id, s)} fullWidth />
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function ApplicationList({ applications, onStatusChange, onDelete }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  if (applications.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="text.secondary">No applications found. Upload a CSV or change your filters.</Typography>
      </Paper>
    );
  }

  if (isMobile) {
    return (
      <Stack spacing={2}>
        {applications.map((app) => (
          <ApplicationCard key={app._id} app={app} onStatusChange={onStatusChange} onDelete={onDelete} />
        ))}
      </Stack>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table>
        <TableHead>
          <TableRow sx={{ '& th': { fontWeight: 700, bgcolor: 'grey.50' } }}>
            <TableCell>Name</TableCell>
            <TableCell>Role</TableCell>
            <TableCell>City</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {applications.map((app) => (
            <TableRow
              key={app._id}
              hover
              sx={{ bgcolor: app.isDuplicate ? DUPLICATE_BG : app.isEmailValid ? undefined : INVALID_BG }}
            >
              <TableCell>
                <Stack direction="row" spacing={1} alignItems="center">
                  <span>{app.name}</span>
                  {app.isDuplicate && <Chip size="small" color="error" label="Duplicate" />}
                </Stack>
              </TableCell>
              <TableCell>{app.role}</TableCell>
              <TableCell>{app.city}</TableCell>
              <TableCell>
                <EmailCell email={app.email} isValid={app.isEmailValid} />
              </TableCell>
              <TableCell>
                <StatusField value={app.status} onChange={(s) => onStatusChange(app._id, s)} />
              </TableCell>
              <TableCell align="right">
                <Tooltip title="Delete">
                  <IconButton color="error" aria-label="Delete record" onClick={() => onDelete(app._id)}>
                    <DeleteOutlineIcon />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}