import { AppBar, Button, Toolbar, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';

export default function AppHeader({ user, onLogout }) {
  return (
    <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
      <Toolbar sx={{ gap: 1 }}>
        <WorkOutlineIcon color="primary" />
        <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }} noWrap>
          Job Application Tracker
        </Typography>
        {user && (
          <Typography
            variant="body2"
            color="text.secondary"
            noWrap
            sx={{ display: { xs: 'none', sm: 'block' }, maxWidth: 200 }}
          >
            {user.name}
          </Typography>
        )}
        <Button color="inherit" startIcon={<LogoutIcon />} onClick={onLogout}>
          Logout
        </Button>
      </Toolbar>
    </AppBar>
  );
}
