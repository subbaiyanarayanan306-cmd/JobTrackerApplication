import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box, Container, LinearProgress, Paper, Snackbar, Stack, Typography } from '@mui/material';
import AppHeader from '../components/AppHeader';
import UploadCsv from '../components/UploadCsv';
import FilterBar from '../components/FilterBar';
import ApplicationList from '../components/ApplicationList';
import ConfirmDialog from '../components/ConfirmDialog';
import ImportSummaryDialog from '../components/ImportSummaryDialog';
import { useAuth } from '../context/AuthContext';
import * as api from '../api/applicationApi';

function StatCard({ label, value, color = 'text.primary' }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, flex: '1 1 140px' }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h5" fontWeight={700} color={color}>
        {value}
      </Typography>
    </Paper>
  );
}

export default function DashboardPage() {
  const { user, logout } = useAuth();

  const [applications, setApplications] = useState([]);
  const [cities, setCities] = useState([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ q: '', city: '', status: '' });
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const notify = useCallback((message, severity = 'success') => {
    setToast({ open: true, message, severity });
  }, []);

  // Debounce the search box so we don't call the API on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((f) => ({ ...f, q: search.trim() }));
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .fetchApplications(filters)
      .then((data) => {
        if (active) setApplications(data);
      })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filters, reloadKey, notify]);

  useEffect(() => {
    api.fetchCities().then(setCities).catch(() => {});
  }, [reloadKey]);

  const stats = useMemo(
    () => ({
      total: applications.length,
      interviews: applications.filter((a) => a.status === 'Interview').length,
      offers: applications.filter((a) => a.status === 'Offer').length,
      invalid: applications.filter((a) => !a.isEmailValid).length,
      duplicates: applications.filter((a) => a.isDuplicate).length,
    }),
    [applications]
  );

  const handleUpload = async (file) => {
    setUploading(true);
    try {
      const result = await api.uploadCsv(file);
      setImportResult(result);
      setReloadKey((k) => k + 1);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      const updated = await api.updateStatus(id, status);
      setApplications((prev) => prev.map((a) => (a._id === id ? updated : a)));
      notify('Status updated');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleConfirm = async () => {
    const action = confirm;
    setConfirm(null);
    if (!action) return;

    try {
      if (action.type === 'delete') {
        await api.deleteApplication(action.id);
        notify('Record deleted');
      } else if (action.type === 'duplicates') {
        const { removed } = await api.removeDuplicates();
        notify(
          removed ? `Removed ${removed} duplicate record(s)` : 'No duplicates found',
          removed ? 'success' : 'info'
        );
      }
      setReloadKey((k) => k + 1);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleExport = async () => {
    try {
      await api.exportApplications(filters);
      notify('CSV exported');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppHeader user={user} onLogout={logout} />

      <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
        <Stack spacing={3}>
          <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap">
            <StatCard label="Showing" value={stats.total} />
            <StatCard label="Interviews" value={stats.interviews} color="warning.main" />
            <StatCard label="Offers" value={stats.offers} color="success.main" />
            <StatCard label="Invalid emails" value={stats.invalid} color="error.main" />
            <StatCard label="Duplicates" value={stats.duplicates} color="error.main" />
          </Stack>

          <UploadCsv onUpload={handleUpload} uploading={uploading} />

          <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack spacing={2}>
              <Typography variant="h6" fontWeight={700}>
                Applications
              </Typography>

              <FilterBar
                search={search}
                onSearchChange={setSearch}
                city={filters.city}
                onCityChange={(city) => setFilters((f) => ({ ...f, city }))}
                status={filters.status}
                onStatusChange={(status) => setFilters((f) => ({ ...f, status }))}
                cities={cities}
                onExport={handleExport}
                onRemoveDuplicates={() =>
                  setConfirm({
                    type: 'duplicates',
                    title: 'Remove duplicates?',
                    message:
                      'Keeps the oldest record for each name, role and city (letter case ignored) and deletes the other copies.',
                    confirmText: 'Remove',
                  })
                }
              />

              {loading && <LinearProgress />}

              <ApplicationList
                applications={applications}
                onStatusChange={handleStatusChange}
                onDelete={(id) =>
                  setConfirm({
                    type: 'delete',
                    id,
                    title: 'Delete record?',
                    message: 'This cannot be undone.',
                    confirmText: 'Delete',
                    danger: true,
                  })
                }
              />
            </Stack>
          </Paper>
        </Stack>
      </Container>

      <ImportSummaryDialog result={importResult} onClose={() => setImportResult(null)} />

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.title || ''}
        message={confirm?.message || ''}
        confirmText={confirm?.confirmText}
        danger={confirm?.danger}
        onConfirm={handleConfirm}
        onClose={() => setConfirm(null)}
      />

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((t) => ({ ...t, open: false }))}
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}