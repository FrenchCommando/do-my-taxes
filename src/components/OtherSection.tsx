import {
  Accordion, AccordionSummary, AccordionDetails,
  Typography, Button, IconButton, Box, Grid,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useTaxStore } from '../store/taxStore';
import NumberField from './NumberField';

export default function OtherSection() {
  const { Other, medical_expenses: medicalExpenses, amt_adjustments: amt } = useTaxStore((s) => s.input);
  const { addOther, updateOther, removeOther, updateAmtAdjustments, setField } = useTaxStore();
  const hasAny = Other.length > 0 || medicalExpenses !== 0 || amt.iso_spread !== 0 || amt.private_activity_bond_interest !== 0 || amt.other !== 0;

  return (
    <Accordion defaultExpanded={hasAny}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="h6" sx={{ opacity: hasAny ? 1 : 0.5 }}>
          Other &amp; AMT Adjustments ({Other.length})
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        {Other.map((o) => (
          <Box key={o.id} sx={{ display: 'flex', gap: 0.75, mb: 0.5, alignItems: 'center' }}>
            <Grid container spacing={0.75} sx={{ flex: 1 }}>
              <Grid size={{ xs: 4 }}>
                <NumberField label="Property Tax" value={o.PropertyTax} onChange={(v) => updateOther(o.id, { PropertyTax: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 4 }}>
                <NumberField label="Co-op State Taxes" value={o.CoopStateTaxes} onChange={(v) => updateOther(o.id, { CoopStateTaxes: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 4 }}>
                <NumberField label="Days in NYC" value={o.DaysInNYC} onChange={(v) => updateOther(o.id, { DaysInNYC: v })} fullWidth />
              </Grid>
            </Grid>
            <IconButton onClick={() => removeOther(o.id)} color="error" size="small"><DeleteIcon fontSize="small" /></IconButton>
          </Box>
        ))}
        <Button startIcon={<AddIcon />} onClick={addOther} variant="outlined" size="small">
          Add Entry
        </Button>
        <Box sx={{ mt: 1 }}>
          <NumberField
            label="Medical & Dental Expenses" value={medicalExpenses} onChange={(v) => setField('medical_expenses', v)}
            helperText="Not reimbursed. Deductible above 7.5% of AGI (10% for NY)." sx={{ width: { xs: '100%', sm: 320 } }}
          />
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, mb: 0.5, display: 'block' }}>
          Form 6251 — AMT Preference Items / Adjustments (optional)
        </Typography>
        <Grid container spacing={0.75}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <NumberField label="ISO Exercise Spread (L2i)" value={amt.iso_spread} onChange={(v) => updateAmtAdjustments({ iso_spread: v })} fullWidth />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <NumberField label="Private Activity Bond Int. (L2g)" value={amt.private_activity_bond_interest} onChange={(v) => updateAmtAdjustments({ private_activity_bond_interest: v })} fullWidth />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <NumberField label="Other AMT Adjustments (L3)" value={amt.other} onChange={(v) => updateAmtAdjustments({ other: v })} fullWidth />
          </Grid>
        </Grid>
      </AccordionDetails>
    </Accordion>
  );
}
