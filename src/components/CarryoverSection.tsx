import {
  Accordion, AccordionSummary, AccordionDetails,
  Typography, Grid, Button, Stack, FormControlLabel, Checkbox,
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

  const py: PriorYear = priorYear || { taxable_income: 0, schedule_d_net_short_term: 0, schedule_d_net_long_term: 0, schedule_d_loss_deduction: 0 };
  const hasValues = priorYear !== null;
  // 0 = standard deduction last year, undefined = not given (the computation asks for it when there is a refund)
  const tookStandardDeduction = py.itemized_deductions === 0;
  const optional = (value: number) => (value === 0 ? undefined : value);

  return (
    <Accordion defaultExpanded={false}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="h6" sx={{ opacity: hasValues ? 1 : 0.5 }}>
          Prior Year Carryover (optional)
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.75, display: 'block' }}>
          Optional: fill in capital loss, foreign tax credit, IRA basis, or charitable carryovers from last year, or import <code>carryover.json</code>.
        </Typography>
        <Stack direction="row" spacing={0.75} sx={{ mb: 1 }}>
          <Button variant="outlined" size="small" onClick={handleImportCarryover}>
            Import carryover.json
          </Button>
          {hasValues && (
            <Button variant="text" size="small" color="error" onClick={() => setField('prior_year', null)}>
              Clear
            </Button>
          )}
        </Stack>
        <Grid container spacing={0.75}>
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
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, mb: 0.75, display: 'block' }}>
          Underpayment check (Form 2210): paying 100% of last year&apos;s tax (110% if AGI was over $150k) avoids the penalty.
        </Typography>
        <Grid container spacing={0.75}>
          <Grid size={{ xs: 6 }}>
            <NumberField label="Total Tax (1040 L24)" value={py.total_tax ?? 0} onChange={(v) => update({ total_tax: optional(v) })} fullWidth />
          </Grid>
          <Grid size={{ xs: 6 }}>
            <NumberField label="AGI (1040 L11)" value={py.adjusted_gross_income ?? 0} onChange={(v) => update({ adjusted_gross_income: optional(v) })} fullWidth />
          </Grid>
        </Grid>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          State refund (1099-G box 2): taxable only if you itemized last year.
        </Typography>
        <FormControlLabel
          control={
            <Checkbox
              size="small" checked={tookStandardDeduction}
              onChange={(e) => {
                const value = e.target.checked ? 0 : undefined;
                update({ itemized_deductions: value, standard_deduction: value, salt_paid: value, salt_deduction: value });
              }}
            />
          }
          label="I took the standard deduction last year"
        />
        {!tookStandardDeduction && (
          <Grid container spacing={0.75} sx={{ mt: 0.25 }}>
            <Grid size={{ xs: 6, sm: 3 }}>
              <NumberField label="Itemized (Sch A L17)" value={py.itemized_deductions ?? 0} onChange={(v) => update({ itemized_deductions: optional(v) })} fullWidth />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <NumberField label="Standard Deduction" value={py.standard_deduction ?? 0} onChange={(v) => update({ standard_deduction: optional(v) })} helperText="The one you could have taken" fullWidth />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <NumberField label="SALT Paid (Sch A L5d)" value={py.salt_paid ?? 0} onChange={(v) => update({ salt_paid: optional(v) })} fullWidth />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <NumberField label="SALT Deducted (L5e)" value={py.salt_deduction ?? 0} onChange={(v) => update({ salt_deduction: optional(v) })} fullWidth />
            </Grid>
          </Grid>
        )}
      </AccordionDetails>
    </Accordion>
  );
}
