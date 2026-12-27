import {
  Accordion, AccordionSummary, AccordionDetails,
  Typography, Grid, Button, Stack,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTaxStore } from '../store/taxStore';
import NumberField from './NumberField';
import type { PriorYear } from '../types/input';

export default function CarryoverSection() {
  const priorYear = useTaxStore((s) => s.input.prior_year);
  const setField = useTaxStore((s) => s.setField);

  const update = (data: Partial<PriorYear>) => {
    setField('prior_year', {
      taxable_income: 0,
      schedule_d_net_short_term: 0,
      schedule_d_net_long_term: 0,
      schedule_d_loss_deduction: 0,
      ...priorYear,
      ...data,
    });
  };

  const handleImportCarryover = () => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json';
    fileInput.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('Expected a JSON object');
        }
        update(parsed);
      } catch (err) {
        alert('Could not import carryover.json: ' + (err instanceof Error ? err.message : String(err)));
      }
    };
    fileInput.click();
  };

  const py = priorYear || { taxable_income: 0, schedule_d_net_short_term: 0, schedule_d_net_long_term: 0, schedule_d_loss_deduction: 0 };
  const hasValues = priorYear !== null;

  return (
    <Accordion defaultExpanded={false}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="h6" sx={{ opacity: hasValues ? 1 : 0.5 }}>
          Prior Year Carryover (optional)
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          Only fill this in if you had capital losses, excess foreign tax credit, IRA basis, or charitable carryovers
          from the prior year. Import last year's <code>carryover.json</code> or enter the values manually.
        </Typography>
        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          <Button variant="outlined" size="small" onClick={handleImportCarryover}>
            Import carryover.json
          </Button>
          {hasValues && (
            <Button variant="text" size="small" color="error" onClick={() => setField('prior_year', null)}>
              Clear
            </Button>
          )}
        </Stack>
        <Grid container spacing={1}>
          <Grid size={{ xs: 6, sm: 3 }}>
            <NumberField label="Taxable Income" value={py.taxable_income} onChange={(v) => update({ taxable_income: v })} fullWidth />
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <NumberField label="Sched D Net Short-Term" value={py.schedule_d_net_short_term} onChange={(v) => update({ schedule_d_net_short_term: v })} fullWidth />
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <NumberField label="Sched D Net Long-Term" value={py.schedule_d_net_long_term} onChange={(v) => update({ schedule_d_net_long_term: v })} fullWidth />
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <NumberField label="Sched D Loss Deduction" value={py.schedule_d_loss_deduction} onChange={(v) => update({ schedule_d_loss_deduction: v })} fullWidth />
          </Grid>
          <Grid size={{ xs: 6, sm: 4 }}>
            <NumberField label="Foreign Tax Credit Carryover" value={py.foreign_tax_credit_carryforward ?? 0} onChange={(v) => update({ foreign_tax_credit_carryforward: v })} fullWidth />
          </Grid>
          <Grid size={{ xs: 6, sm: 4 }}>
            <NumberField label="Prior-Year IRA Basis (8606)" value={py.ira_basis ?? 0} onChange={(v) => update({ ira_basis: v })} fullWidth />
          </Grid>
          <Grid size={{ xs: 6, sm: 4 }}>
            <NumberField label="Charitable Carryover" value={py.charitable_carryover ?? 0} onChange={(v) => update({ charitable_carryover: v })} fullWidth />
          </Grid>
        </Grid>
      </AccordionDetails>
    </Accordion>
  );
}
