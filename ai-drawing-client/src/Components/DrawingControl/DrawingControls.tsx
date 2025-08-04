import { Stack, Button, Typography, TextField, Autocomplete } from '@mui/material';
import { Drawing } from '../../Types/Drawing';
import './DrawingControls.css';

type Props = {
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onNew: () => void;
  onSave: () => void;
  drawings: Drawing[];
  selectedIndex: number;
  onSelectDrawing: (index: number) => void;
};

export const DrawingControls = ({
  onUndo,
  onRedo,
  onClear,
  onNew,
  onSave,
  drawings,
  selectedIndex,
  onSelectDrawing,
}: Props) => {
  
  return (
    <Stack
      direction="row"
      spacing={1}
      justifyContent="center"
      alignItems="center"
      flexWrap="wrap"
      className="drawing-controls"
    >
      <Typography className="drawing-label">בחר ציור:</Typography>

      <Autocomplete
        options={drawings.map((d, i) => ({ label: d.title || `ציור ${i + 1}`, index: i }))}
        getOptionLabel={(option) => option.label}
        value={
          drawings[selectedIndex]
            ? { label: drawings[selectedIndex].title || `ציור ${selectedIndex + 1}`, index: selectedIndex }
            : null
        }
        onChange={(e, newValue) => {
          if (newValue) onSelectDrawing(newValue.index);
        }}
        renderInput={(params) => (
          <TextField {...params} label="חפש ציור..." size="small" className="drawing-autocomplete" />
        )}
      />

      <Stack direction="row" spacing={1} flexWrap="wrap" className="button-group">
        <Button variant="contained" color="info" onClick={onNew}>+ New Drawing</Button>
        <Button variant="contained" color="error" onClick={onUndo}>Undo</Button>
        <Button variant="contained" color="secondary" onClick={onRedo}>Redo</Button>
        <Button variant="contained" color="warning" onClick={onClear}>Clear</Button>
        <Button variant="contained" color="success" onClick={onSave}>Save</Button>
      </Stack>
    </Stack>
  );
};
