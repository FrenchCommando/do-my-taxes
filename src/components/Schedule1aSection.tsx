import {
  Accordion, AccordionSummary, AccordionDetails,
  Typography, Button, TextField, Grid, IconButton, Box, Alert,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useTaxStore } from '../store/taxStore';
import NumberField from './NumberField';

/** Schedule 1-A (2025-2028): no tax on tips, overtime, car loan interest. The senior deduction uses the
 * birth dates in the Filing section. */
export default function Schedule1aSection() {
  const input = useTaxStore((s) => s.input);
  const { setField, addVehicleLoan, updateVehicleLoan, removeVehicleLoan } = useTaxStore();
  const isMfs = input.filing_status === 'married_filing_separately';
  const hasValues = input.qualified_tips || input.qualified_tips_business || input.qualified_overtime
    || input.qualified_overtime_1099 || input.vehicle_loans.length > 0;

  return (
    <Accordion defaultExpanded={Boolean(hasValues)}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="h6" sx={{ opacity: hasValues ? 1 : 0.5 }}>
          Tips, Overtime, Car Loan Interest (Schedule 1-A)
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.75, display: 'block' }}>
          Qualified amounts only: tips in an eligible occupation, overtime premium (the "half" in time-and-a-half), interest on a new US-assembled personal vehicle loan.
        </Typography>
        {isMfs && (
          <Alert severity="info" sx={{ mb: 0.75 }}>
            Married Filing Separately: tips, overtime, and senior deductions are disallowed under Schedule 1-A.
            Only car loan interest (Part IV) applies.
          </Alert>
        )}
        <Grid container spacing={0.75}>
          <Grid size={{ xs: 6, sm: 3 }}>
            <NumberField label="Tips (W-2)" value={input.qualified_tips} onChange={(v) => setField('qualified_tips', v)} disabled={isMfs} fullWidth />
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <NumberField label="Tips (business)" value={input.qualified_tips_business} onChange={(v) => setField('qualified_tips_business', v)} disabled={isMfs} fullWidth />
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <NumberField label="Overtime (W-2)" value={input.qualified_overtime} onChange={(v) => setField('qualified_overtime', v)} disabled={isMfs} fullWidth />
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <NumberField label="Overtime (1099)" value={input.qualified_overtime_1099} onChange={(v) => setField('qualified_overtime_1099', v)} disabled={isMfs} fullWidth />
          </Grid>
        </Grid>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1, mb: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            Vehicle loans (up to 2)
          </Typography>
          <Button startIcon={<AddIcon />} onClick={addVehicleLoan} variant="outlined" size="small" disabled={input.vehicle_loans.length >= 2}>
            Add Loan
          </Button>
        </Box>
        {input.vehicle_loans.map((loan, index) => (
          <Box key={index} sx={{ display: 'flex', gap: 0.75, mb: 0.5, alignItems: 'center', flexWrap: 'wrap' }}>
            <TextField label="VIN" size="small" value={loan.VIN} onChange={(e) => updateVehicleLoan(index, { VIN: e.target.value })} sx={{ flex: 1, minWidth: 160 }} />
            <NumberField label="Interest paid" value={loan.Interest} onChange={(v) => updateVehicleLoan(index, { Interest: v })} sx={{ width: 130 }} />
            <NumberField label="Business sch. ded." value={loan.DeductedOnBusinessSchedule} onChange={(v) => updateVehicleLoan(index, { DeductedOnBusinessSchedule: v })} sx={{ width: 140 }} />
            <IconButton onClick={() => removeVehicleLoan(index)} color="error" size="small"><DeleteIcon fontSize="small" /></IconButton>
          </Box>
        ))}
      </AccordionDetails>
    </Accordion>
  );
}
