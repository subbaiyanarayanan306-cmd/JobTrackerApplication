import { useRef, useState } from 'react';
import { Alert, Button, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

export default function UploadCsv({ onUpload, uploading }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [clientError, setClientError] = useState('');

  const validateAndUpload = (file) => {
    setClientError('');
    if (!file) return;

    if (!/\.(csv|xlsx)$/i.test(file.name)) {
      setClientError('Wrong file type. Please choose a .csv or .xlsx file.');
      return;
    }
    if (file.size === 0) {
      setClientError('The file is empty.');
      return;
    }
    if (file.size > MAX_SIZE) {
      setClientError('File is too large. The maximum size is 5 MB.');
      return;
    }
    onUpload(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    validateAndUpload(e.dataTransfer.files[0]);
  };

  return (
    <Paper
      variant="outlined"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      sx={{
        p: { xs: 2, sm: 3 },
        borderStyle: 'dashed',
        borderWidth: 2,
        borderColor: dragging ? 'primary.main' : 'divider',
        bgcolor: dragging ? 'action.hover' : 'background.paper',
        transition: 'all 0.2s ease',
        textAlign: 'center',
      }}
    >
      <Stack alignItems="center" spacing={1}>
        <UploadFileIcon color="primary" sx={{ fontSize: 40 }} />
        <Typography fontWeight={600}>Drag and drop a CSV or Excel file here</Typography>
        <Typography variant="body2" color="text.secondary">
          Required columns: name, email, role, city
        </Typography>
        <Button variant="contained" onClick={() => inputRef.current?.click()} disabled={uploading}>
          {uploading ? 'Uploading...' : 'Choose file'}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          hidden
          onChange={(e) => {
            validateAndUpload(e.target.files[0]);
            e.target.value = '';
          }}
        />
      </Stack>

      {uploading && <LinearProgress sx={{ mt: 2 }} />}
      {clientError && (
        <Alert severity="error" sx={{ mt: 2, textAlign: 'left' }}>
          {clientError}
        </Alert>
      )}
    </Paper>
  );
}
