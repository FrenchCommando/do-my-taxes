import { useState } from 'react';
import {
  Accordion, AccordionSummary, AccordionDetails,
  Typography, TextField, Grid, FormControl, InputLabel, Select, MenuItem, Alert,
  Button, IconButton, Box, FormControlLabel, Checkbox, Collapse,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useTaxStore } from '../store/taxStore';
import { FILING_STATUS_LABELS, PROVISIONAL_YEARS, TAX_YEARS } from '../computation/config';
import type { FilingStatus, TaxYear } from '../computation/config';

export default function FilingSection() {
  const {
    year, filing_status: filingStatus, birth_date: birthDate, blind, spouse, dependents,
    occupation, phone, email, routing_number: routingNumber, account_number: accountNumber, checking,
  } = useTaxStore((s) => s.input);
  const { setField, updateSpouse, addDependent, updateDependent, removeDependent } = useTaxStore();
  const [showPdfDetails, setShowPdfDetails] = useState(false);
  const marriedFilingJointly = filingStatus === 'married_filing_jointly';

  return (
    <Accordion defaultExpanded>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="h6">
          Filing: {year}, {FILING_STATUS_LABELS[filingStatus]}{dependents.length > 0 ? ` (${dependents.length} dep.)` : ''}
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Grid container spacing={0.75}>
          <Grid size={{ xs: 6, sm: 4 }}>
            <FormControl size="small" fullWidth>
              <InputLabel>Tax year</InputLabel>
              <Select value={year} label="Tax year" onChange={(e) => setField('year', e.target.value as TaxYear)}>
                {TAX_YEARS.map((each) => (
                  <MenuItem key={each} value={each}>
                    {each}{PROVISIONAL_YEARS.includes(each) ? ' (provisional)' : ''}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 6, sm: 4 }}>
            <FormControl size="small" fullWidth>
              <InputLabel>Filing status</InputLabel>
              <Select value={filingStatus} label="Filing status" onChange={(e) => setField('filing_status', e.target.value as FilingStatus)}>
                {Object.entries(FILING_STATUS_LABELS).map(([value, text]) => (
                  <MenuItem key={value} value={value}>{text}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              label="Your birth date" type="date" size="small" fullWidth value={birthDate}
              onChange={(e) => setField('birth_date', e.target.value)}
              title="Optional: 65+ standard deduction and senior deduction, NY pension exclusion (59½+)"
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Grid>
        </Grid>
        <FormControlLabel
          control={<Checkbox size="small" checked={blind} onChange={(e) => setField('blind', e.target.checked)} />}
          label="You are blind"
        />
        {marriedFilingJointly && (
          <FormControlLabel
            control={<Checkbox size="small" checked={spouse.blind} onChange={(e) => updateSpouse({ blind: e.target.checked })} />}
            label="Spouse is blind"
          />
        )}
        {PROVISIONAL_YEARS.includes(year) && (
          <Alert severity="warning" sx={{ mt: 0.75 }}>
            {year} is provisional: federal (Rev. Proc. 2025-32), NYS/NYC tax rates (IT-2105-I 2026), and NY itemized
            deductions (IT-196-I 2026) are in, but final IRS Schedule A / Form 8949 and NY IT-201 PDFs are not all
            published yet, so there is no PDF download.
          </Alert>
        )}
        {marriedFilingJointly && (
          <Box sx={{ mt: 0.75 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              Spouse (your own name/SSN come from your W-2s; mark spouse W-2s as "Spouse")
            </Typography>
            <Grid container spacing={0.75}>
              <Grid size={{ xs: 5, sm: 2.5 }}>
                <TextField label="First" size="small" fullWidth value={spouse.first_name} onChange={(e) => updateSpouse({ first_name: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 2, sm: 1 }}>
                <TextField label="MI" size="small" fullWidth value={spouse.initial} onChange={(e) => updateSpouse({ initial: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 5, sm: 2.5 }}>
                <TextField label="Last" size="small" fullWidth value={spouse.last_name} onChange={(e) => updateSpouse({ last_name: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <TextField label="SSN" size="small" fullWidth value={spouse.ssn} onChange={(e) => updateSpouse({ ssn: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <TextField label="Occupation" size="small" fullWidth value={spouse.occupation} onChange={(e) => updateSpouse({ occupation: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 4, sm: 2 }}>
                <TextField
                  label="Birth date" type="date" size="small" fullWidth value={spouse.birth_date}
                  onChange={(e) => updateSpouse({ birth_date: e.target.value })}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
            </Grid>
          </Box>
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.75, flexWrap: 'wrap' }}>
          <Button startIcon={<AddIcon />} onClick={addDependent} variant="outlined" size="small">
            Add Dependent
          </Button>
          <Button variant="text" size="small" onClick={() => setShowPdfDetails((v) => !v)}>
            {showPdfDetails ? 'Hide' : 'Show'} personal / direct deposit (for PDF)
          </Button>
        </Box>
        {dependents.length > 0 && (
          <Box sx={{ mt: 0.75 }}>
            {dependents.map((dep) => (
              <Box key={dep.id} sx={{ display: 'flex', gap: 0.75, mb: 0.5, alignItems: 'center', flexWrap: 'wrap' }}>
                <TextField label="First" size="small" value={dep.first_name} onChange={(e) => updateDependent(dep.id, { first_name: e.target.value })} sx={{ width: 95 }} />
                <TextField label="Last" size="small" value={dep.last_name} onChange={(e) => updateDependent(dep.id, { last_name: e.target.value })} sx={{ width: 95 }} />
                <TextField label="SSN" size="small" value={dep.ssn} onChange={(e) => updateDependent(dep.id, { ssn: e.target.value })} sx={{ width: 105 }} />
                <TextField label="Relation" size="small" value={dep.relationship} onChange={(e) => updateDependent(dep.id, { relationship: e.target.value })} sx={{ width: 95 }} />
                <TextField
                  label="Birth date" type="date" size="small" value={dep.birth_date}
                  onChange={(e) => updateDependent(dep.id, { birth_date: e.target.value })}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ width: 135 }}
                />
                <IconButton onClick={() => removeDependent(dep.id)} color="error" size="small"><DeleteIcon fontSize="small" /></IconButton>
              </Box>
            ))}
          </Box>
        )}
        <Collapse in={showPdfDetails}>
          <Grid container spacing={0.75} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 4, sm: 2.5 }}>
              <TextField label="Occupation" size="small" fullWidth value={occupation} onChange={(e) => setField('occupation', e.target.value)} />
            </Grid>
            <Grid size={{ xs: 4, sm: 2.5 }}>
              <TextField label="Phone" size="small" fullWidth value={phone} onChange={(e) => setField('phone', e.target.value)} />
            </Grid>
            <Grid size={{ xs: 4, sm: 3 }}>
              <TextField label="Email" size="small" fullWidth value={email} onChange={(e) => setField('email', e.target.value)} />
            </Grid>
            <Grid size={{ xs: 4, sm: 2 }}>
              <TextField label="Routing #" size="small" fullWidth value={routingNumber} onChange={(e) => setField('routing_number', e.target.value)} />
            </Grid>
            <Grid size={{ xs: 4, sm: 2 }}>
              <TextField label="Account #" size="small" fullWidth value={accountNumber} onChange={(e) => setField('account_number', e.target.value)} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={<Checkbox size="small" checked={checking} onChange={(e) => setField('checking', e.target.checked)} />}
                label="Checking account (uncheck for Savings)"
              />
            </Grid>
          </Grid>
        </Collapse>
      </AccordionDetails>
    </Accordion>
  );
}
