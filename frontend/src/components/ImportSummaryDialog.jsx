import { Button, Dialog, DialogActions, DialogContent, DialogTitle, List, ListItem, ListItemText, Stack, Typography } from '@mui/material';

export default function ImportSummaryDialog({ result, onClose }) {
  if (!result) return null;

  const rows = [
    ['Rows in file', result.totalRows],
    ['Records added', result.inserted],
    ['Duplicates (shown in red)', result.duplicates],
    ['Incomplete rows skipped', result.incompleteRowsSkipped],
    ['Invalid emails (highlighted)', result.invalidEmails],
  ];

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Import complete</DialogTitle>
      <DialogContent>
        <Stack spacing={1}>
          {rows.map(([label, value]) => (
            <Stack key={label} direction="row" justifyContent="space-between">
              <Typography>{label}</Typography>
              <Typography fontWeight={700}>{value}</Typography>
            </Stack>
          ))}
        </Stack>

        {result.errors.length > 0 && (
          <>
            <Typography fontWeight={600} mt={2}>
              Skipped rows
            </Typography>
            <List dense>
              {result.errors.slice(0, 10).map((e) => (
                <ListItem key={`${e.line}-${e.message}`} disableGutters>
                  <ListItemText primary={`Line ${e.line}: ${e.message}`} />
                </ListItem>
              ))}
            </List>
            {result.errors.length > 10 && (
              <Typography variant="body2" color="text.secondary">
                ...and {result.errors.length - 10} more
              </Typography>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button variant="contained" onClick={onClose}>
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
}