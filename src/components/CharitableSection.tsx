import {
  Accordion, AccordionSummary, AccordionDetails,
  Typography, Button, TextField, IconButton, Box, FormControlLabel, Checkbox,
  FormControl, InputLabel, Select, MenuItem,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useTaxStore } from '../store/taxStore';
import NumberField from './NumberField';
import type { CharitableType } from '../types/input';

export default function CharitableSection() {
  const { Charitable, charitable_carryover: charitableCarryover, prior_year: priorYear, year } = useTaxStore((s) => s.input);
  const { addCharitable, updateCharitable, removeCharitable, setField } = useTaxStore();
  const priorCarryover = priorYear?.charitable_carryover ?? 0;
  const hasAny = Charitable.length > 0 || charitableCarryover > 0 || priorCarryover > 0;
  const carryoverLine = year === '2026' ? 'L14' : 'L13';

  return (
    <Accordion defaultExpanded={hasAny}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="h6" sx={{ opacity: hasAny ? 1 : 0.5 }}>
          Charitable Contributions ({Charitable.length})
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        {Charitable.map((c) => (
          <Box key={c.id} sx={{ display: 'flex', gap: 0.75, mb: 0.5, alignItems: 'center', flexWrap: 'wrap' }}>
            <TextField label="Entity" size="small" value={c.Entity} onChange={(e) => updateCharitable(c.id, { Entity: e.target.value })} sx={{ flex: 1, minWidth: 140 }} />
            <NumberField label="Amount" value={c.Amount} onChange={(v) => updateCharitable(c.id, { Amount: v })} sx={{ width: 115 }} />
            <FormControl size="small" sx={{ minWidth: 105 }}>
              <InputLabel>Type</InputLabel>
              <Select value={c.Type || 'cash'} label="Type" onChange={(e) => updateCharitable(c.id, { Type: e.target.value as CharitableType })}>
                <MenuItem value="cash">Cash (L11)</MenuItem>
                <MenuItem value="non_cash">Non-cash (L12)</MenuItem>
              </Select>
            </FormControl>
            <FormControlLabel
              control={<Checkbox size="small" checked={c.DonorAdvisedFund} onChange={(e) => updateCharitable(c.id, { DonorAdvisedFund: e.target.checked })} />}
              label={<Typography variant="body2">DAF</Typography>}
              title="2026+: gifts to donor-advised funds don't count for the non-itemizer deduction"
            />
            <IconButton onClick={() => removeCharitable(c.id)} color="error" size="small"><DeleteIcon fontSize="small" /></IconButton>
          </Box>
        ))}
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mt: 0.75, flexWrap: 'wrap' }}>
          <Button startIcon={<AddIcon />} onClick={addCharitable} variant="outlined" size="small">
            Add Contribution
          </Button>
          <NumberField
            label={`Prior-year carryover (Sch A ${carryoverLine})`}
            value={charitableCarryover}
            placeholder={priorCarryover ? `${priorCarryover} (from carryover)` : '0'}
            onChange={(v) => setField('charitable_carryover', v)}
            sx={{ width: 220 }}
          />
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}
