import { Box, Button, InputAdornment, MenuItem, Stack, TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import CleaningServicesIcon from '@mui/icons-material/CleaningServices';
import { STATUSES } from '../constants';

export default function FilterBar({
  search,
  onSearchChange,
  city,
  onCityChange,
  status,
  onStatusChange,
  cities,
  onExport,
  onRemoveDuplicates,
}) {
  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
      <TextField
        size="small"
        placeholder="Search by name or role"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        fullWidth
        sx={{ maxWidth: { md: 300 } }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />

      <TextField
        select
        size="small"
        label="City"
        value={city}
        onChange={(e) => onCityChange(e.target.value)}
        sx={{ minWidth: { md: 160 } }}
      >
        <MenuItem value="">All cities</MenuItem>
        {cities.map((c) => (
          <MenuItem key={c} value={c}>
            {c}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        size="small"
        label="Status"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        sx={{ minWidth: { md: 160 } }}
      >
        <MenuItem value="">All statuses</MenuItem>
        {STATUSES.map((s) => (
          <MenuItem key={s} value={s}>
            {s}
          </MenuItem>
        ))}
      </TextField>

      <Box sx={{ flexGrow: 1 }} />

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Button
          variant="outlined"
          color="warning"
          startIcon={<CleaningServicesIcon />}
          onClick={onRemoveDuplicates}
        >
          Remove duplicates
        </Button>
        <Button variant="contained" startIcon={<FileDownloadIcon />} onClick={onExport}>
          Export CSV
        </Button>
      </Stack>
    </Stack>
  );
}
