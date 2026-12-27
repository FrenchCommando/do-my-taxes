import {
  Accordion, AccordionSummary, AccordionDetails,
  Typography, Button, TextField, IconButton, Box, Grid, FormControlLabel, Checkbox,
  FormControl, InputLabel, Select, MenuItem,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useTaxStore } from '../store/taxStore';
import NumberField from './NumberField';
import type { W2Owner } from '../types/input';

export default function Section1099R() {
  const {
    '1099R': entries, filing_status: filingStatus,
    ira_nondeductible_contributions: iraContrib,
    ira_prior_basis: iraPriorBasis,
    ira_year_end_value: iraYearEnd,
    prior_year: priorYear,
  } = useTaxStore((s) => s.input);
  const marriedFilingJointly = filingStatus === 'married_filing_jointly';
  const { add1099R, update1099R, remove1099R, setField } = useTaxStore();
  const priorIraBasis = priorYear?.ira_basis ?? 0;
  const hasAny = entries.length > 0 || iraContrib > 0 || iraPriorBasis > 0 || priorIraBasis > 0 || iraYearEnd > 0;

  return (
    <Accordion defaultExpanded={hasAny}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="h6" sx={{ opacity: hasAny ? 1 : 0.5 }}>
          1099-R Retirement & Form 8606 ({entries.length})
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.75, display: 'block' }}>
          401(k)/pension → 1040 5a/5b; IRA → 4a/4b. Use Form 8606 fields below for IRA nondeductible basis &amp; pro-rata Roth conversions. NY IT-201 L29 excludes up to $20k/spouse age 59½+.
        </Typography>
        {entries.map((entry) => (
          <Box key={entry.id} sx={{ mb: 1, p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1, opacity: !marriedFilingJointly && entry.Owner === 'spouse' ? 0.5 : 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.75, flexWrap: 'wrap' }}>
              <TextField label="Payer" size="small" value={entry.Payer} onChange={(e) => update1099R(entry.id, { Payer: e.target.value })} sx={{ flex: 1, minWidth: 160 }} />
              {(marriedFilingJointly || entry.Owner === 'spouse') && (
                <FormControl size="small" sx={{ minWidth: 96 }}>
                  <InputLabel>Owner</InputLabel>
                  <Select value={entry.Owner} label="Owner" onChange={(e) => update1099R(entry.id, { Owner: e.target.value as W2Owner })}>
                    <MenuItem value="self">You</MenuItem>
                    <MenuItem value="spouse">Spouse</MenuItem>
                  </Select>
                </FormControl>
              )}
              <FormControlLabel
                sx={{ ml: 0.25 }}
                control={
                  <Checkbox
                    size="small"
                    checked={entry.IRA}
                    onChange={(e) => update1099R(entry.id, { IRA: e.target.checked, ...(e.target.checked ? {} : { RothConversion: false }) })}
                  />
                }
                label={<Typography variant="body2">IRA</Typography>}
              />
              {entry.IRA && (
                <FormControlLabel
                  control={<Checkbox size="small" checked={Boolean(entry.RothConversion)} onChange={(e) => update1099R(entry.id, { RothConversion: e.target.checked })} />}
                  label={<Typography variant="body2">Roth conv. (8606)</Typography>}
                />
              )}
              <IconButton onClick={() => remove1099R(entry.id)} color="error" size="small"><DeleteIcon fontSize="small" /></IconButton>
            </Box>
            <Grid container spacing={0.75}>
              <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                <NumberField label="B1 Gross" value={entry.GrossDistribution} onChange={(v) => update1099R(entry.id, { GrossDistribution: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                <NumberField label="B2a Taxable" value={entry.TaxableAmount} onChange={(v) => update1099R(entry.id, { TaxableAmount: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                <NumberField label="B4 Fed Tax" value={entry.Federal_tax} onChange={(v) => update1099R(entry.id, { Federal_tax: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                <NumberField label="B14 State Tax" value={entry.State_tax} onChange={(v) => update1099R(entry.id, { State_tax: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                <NumberField label="B17 Local Tax" value={entry.Local_tax} onChange={(v) => update1099R(entry.id, { Local_tax: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                <TextField
                  label="B7 Code" size="small" fullWidth value={entry.DistributionCode}
                  onChange={(e) => update1099R(entry.id, { DistributionCode: e.target.value.toUpperCase() })}
                  title="G: direct rollover / in-plan Roth rollover, H: Roth 401(k) to Roth IRA (both check the rollover box)"
                />
              </Grid>
            </Grid>
          </Box>
        ))}
        <Button startIcon={<AddIcon />} onClick={add1099R} variant="outlined" size="small">
          Add 1099-R
        </Button>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, mb: 0.5, display: 'block' }}>
          Form 8606 — Nondeductible Traditional IRA Basis &amp; Pro-Rata Rule (optional)
        </Typography>
        <Grid container spacing={0.75}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <NumberField label="Nondeductible IRA contrib (L1)" value={iraContrib} onChange={(v) => setField('ira_nondeductible_contributions', v)} fullWidth />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <NumberField
              label="Prior-year IRA basis (L2)"
              value={iraPriorBasis}
              placeholder={priorIraBasis ? `${priorIraBasis} (from carryover)` : '0'}
              onChange={(v) => setField('ira_prior_basis', v)}
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <NumberField label="Dec 31 Trad/SEP/SIMPLE IRA (L6)" value={iraYearEnd} onChange={(v) => setField('ira_year_end_value', v)} fullWidth />
          </Grid>
        </Grid>
      </AccordionDetails>
    </Accordion>
  );
}
