import { useState } from 'react';
import {
  Accordion, AccordionSummary, AccordionDetails,
  Typography, Button, TextField, Grid, IconButton, Box,
  FormControl, InputLabel, Select, MenuItem, Collapse,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useTaxStore } from '../store/taxStore';
import NumberField from './NumberField';
import type { W2Owner } from '../types/input';

export default function W2Section() {
  const { W2, filing_status: filingStatus } = useTaxStore((s) => s.input);
  const marriedFilingJointly = filingStatus === 'married_filing_jointly';
  const { addW2, updateW2, removeW2 } = useTaxStore();
  const [openAddr, setOpenAddr] = useState<Record<string, boolean>>({});

  return (
    <Accordion defaultExpanded={W2.length > 0}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="h6" sx={{ opacity: W2.length > 0 ? 1 : 0.5 }}>
          W-2 Wage Statements ({W2.length})
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        {W2.map((entry) => (
          <Box key={entry.id} sx={{ mb: 1, p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1, opacity: !marriedFilingJointly && entry.Owner === 'spouse' ? 0.5 : 1 }}>
            <Box sx={{ display: 'flex', gap: 0.75, mb: 0.75, alignItems: 'center' }}>
              <TextField label="Company" size="small" value={entry.Company} onChange={(e) => updateW2(entry.id, { Company: e.target.value })} sx={{ flex: 1 }} />
              {(marriedFilingJointly || entry.Owner === 'spouse') && (
                <FormControl size="small" sx={{ minWidth: 95 }}>
                  <InputLabel>Owner</InputLabel>
                  <Select value={entry.Owner} label="Owner" onChange={(e) => updateW2(entry.id, { Owner: e.target.value as W2Owner })}>
                    <MenuItem value="self">You</MenuItem>
                    <MenuItem value="spouse">Spouse</MenuItem>
                  </Select>
                </FormControl>
              )}
              <Button variant="text" size="small" onClick={() => setOpenAddr((m) => ({ ...m, [entry.id]: !m[entry.id] }))}>
                {openAddr[entry.id] ? 'Hide ID/Addr' : 'ID/Addr'}
              </Button>
              <IconButton onClick={() => removeW2(entry.id)} color="error" size="small"><DeleteIcon fontSize="small" /></IconButton>
            </Box>
            <Collapse in={Boolean(openAddr[entry.id])}>
              <Grid container spacing={0.75} sx={{ mb: 0.75 }}>
                <Grid size={{ xs: 4, sm: 3 }}>
                  <TextField label="First Name" size="small" value={entry.FirstName} onChange={(e) => updateW2(entry.id, { FirstName: e.target.value })} fullWidth />
                </Grid>
                <Grid size={{ xs: 4, sm: 3 }}>
                  <TextField label="Last Name" size="small" value={entry.LastName} onChange={(e) => updateW2(entry.id, { LastName: e.target.value })} fullWidth />
                </Grid>
                <Grid size={{ xs: 4, sm: 4 }}>
                  <TextField label="SSN" size="small" value={entry.SSN} onChange={(e) => updateW2(entry.id, { SSN: e.target.value })} fullWidth />
                </Grid>
                <Grid size={{ xs: 4, sm: 2 }}>
                  <TextField label="State" size="small" value={entry.State} onChange={(e) => updateW2(entry.id, { State: e.target.value })} fullWidth />
                </Grid>
                <Grid size={{ xs: 8, sm: 4 }}>
                  <TextField label="Street Address" size="small" value={entry.Address} onChange={(e) => updateW2(entry.id, { Address: e.target.value })} fullWidth />
                </Grid>
                <Grid size={{ xs: 4, sm: 2 }}>
                  <TextField label="Apt" size="small" value={entry.Address_apt} onChange={(e) => updateW2(entry.id, { Address_apt: e.target.value })} fullWidth />
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                  <TextField label="City" size="small" value={entry.Address_city} onChange={(e) => updateW2(entry.id, { Address_city: e.target.value })} fullWidth />
                </Grid>
                <Grid size={{ xs: 3, sm: 1 }}>
                  <TextField label="ST" size="small" value={entry.Address_state} onChange={(e) => updateW2(entry.id, { Address_state: e.target.value })} fullWidth />
                </Grid>
                <Grid size={{ xs: 3, sm: 2 }}>
                  <TextField label="ZIP" size="small" value={entry.Address_zip} onChange={(e) => updateW2(entry.id, { Address_zip: e.target.value })} fullWidth />
                </Grid>
              </Grid>
            </Collapse>
            <Grid container spacing={0.75}>
              <Grid size={{ xs: 6, sm: 3 }}>
                <NumberField label="Wages" value={entry.Wages} onChange={(v) => updateW2(entry.id, { Wages: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <NumberField label="Federal Tax" value={entry.Federal_tax} onChange={(v) => updateW2(entry.id, { Federal_tax: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <NumberField label="SS Wages" value={entry.SocialSecurity_wages} onChange={(v) => updateW2(entry.id, { SocialSecurity_wages: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <NumberField label="SS Tax" value={entry.SocialSecurity_tax} onChange={(v) => updateW2(entry.id, { SocialSecurity_tax: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <NumberField label="Medicare Wages" value={entry.Medicare_wages} onChange={(v) => updateW2(entry.id, { Medicare_wages: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <NumberField label="Medicare Tax" value={entry.Medicare_tax} onChange={(v) => updateW2(entry.id, { Medicare_tax: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <NumberField label="State Tax" value={entry.State_tax} onChange={(v) => updateW2(entry.id, { State_tax: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <NumberField label="Local Tax" value={entry.Local_tax} onChange={(v) => updateW2(entry.id, { Local_tax: v })} fullWidth />
              </Grid>
            </Grid>
          </Box>
        ))}
        <Button startIcon={<AddIcon />} onClick={addW2} variant="outlined" size="small">
          Add W-2
        </Button>
      </AccordionDetails>
    </Accordion>
  );
}
