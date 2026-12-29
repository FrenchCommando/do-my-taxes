import {
  Accordion, AccordionSummary, AccordionDetails,
  Typography, Button, TextField, Grid, IconButton, Box,
  FormControl, InputLabel, Select, MenuItem, FormControlLabel, Checkbox,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useTaxStore } from '../store/taxStore';
import NumberField from './NumberField';
import type { Trade } from '../types/input';

export default function Section1099() {
  const entries = useTaxStore((s) => s.input['1099']);
  const { add1099, update1099, remove1099, addTrade, updateTrade, removeTrade } = useTaxStore();

  return (
    <Accordion defaultExpanded={entries.length > 0}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="h6" sx={{ opacity: entries.length > 0 ? 1 : 0.5 }}>
          1099 Income ({entries.length})
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        {entries.map((entry) => (
          <Box key={entry.id} sx={{ mb: 1, p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75, gap: 0.75 }}>
              <TextField label="Institution" size="small" value={entry.Institution} onChange={(e) => update1099(entry.id, { Institution: e.target.value })} sx={{ flex: 1 }} />
              <IconButton onClick={() => remove1099(entry.id)} color="error" size="small"><DeleteIcon fontSize="small" /></IconButton>
            </Box>
            <Grid container spacing={0.75}>
              <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                <NumberField label="Interest" value={entry.Interest} onChange={(v) => update1099(entry.id, { Interest: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                <NumberField label="US Govt Bonds" value={entry.InterestBondsObligations} onChange={(v) => update1099(entry.id, { InterestBondsObligations: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                <NumberField label="Ord. Divs" value={entry['Ordinary Dividends']} onChange={(v) => update1099(entry.id, { 'Ordinary Dividends': v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                <NumberField label="Qual. Divs" value={entry['Qualified Dividends']} onChange={(v) => update1099(entry.id, { 'Qualified Dividends': v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                <NumberField label="Cap Gain Dist." value={entry['Capital Gain Distributions']} onChange={(v) => update1099(entry.id, { 'Capital Gain Distributions': v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                <NumberField label="Foreign Tax" value={entry['Foreign Tax Paid']} onChange={(v) => update1099(entry.id, { 'Foreign Tax Paid': v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                <TextField label="Foreign Ctry" size="small" value={entry['Foreign Country']} onChange={(e) => update1099(entry.id, { 'Foreign Country': e.target.value })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                <NumberField label="Realized 1256" value={entry.Realized1256} onChange={(v) => update1099(entry.id, { Realized1256: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                <NumberField label="Unrealized 1256" value={entry.Unrealized1256} onChange={(v) => update1099(entry.id, { Unrealized1256: v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                <NumberField label="Other Income" value={entry['Other Income']} onChange={(v) => update1099(entry.id, { 'Other Income': v })} fullWidth />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField label="Other Description" size="small" value={entry['Other Description']} onChange={(e) => update1099(entry.id, { 'Other Description': e.target.value })} fullWidth />
              </Grid>
            </Grid>

            {/* Trades sub-section */}
            <Box sx={{ mt: 1, pl: 1, borderLeft: '2px solid', borderColor: 'primary.main' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: entry.Trades.length > 0 ? 0.5 : 0 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Trades ({entry.Trades.length})
                </Typography>
                <Button startIcon={<AddIcon />} onClick={() => addTrade(entry.id)} variant="text" size="small">
                  Add Trade
                </Button>
              </Box>
              {entry.Trades.map((trade, ti) => (
                <Box key={ti} sx={{ mb: 0.75, p: 0.75, bgcolor: 'action.hover', borderRadius: 1 }}>
                  <Box sx={{ display: 'flex', gap: 0.75, mb: 0.75, alignItems: 'center', flexWrap: 'wrap' }}>
                    <TextField label="Description" size="small" value={trade.SalesDescription} onChange={(e) => updateTrade(entry.id, ti, { SalesDescription: e.target.value })} sx={{ flex: 1, minWidth: 120 }} />
                    <TextField label="Shares" size="small" value={trade.Shares} onChange={(e) => updateTrade(entry.id, ti, { Shares: e.target.value })} sx={{ width: 85 }} />
                    <FormControl size="small" sx={{ minWidth: 80 }}>
                      <InputLabel>Term</InputLabel>
                      <Select
                        value={trade.LongShort}
                        label="Term"
                        onChange={(e) => {
                          const nextTerm = e.target.value as Trade['LongShort'];
                          const shortToLong: Record<string, Trade['FormCode']> = { A: 'D', B: 'E', C: 'F' };
                          const longToShort: Record<string, Trade['FormCode']> = { D: 'A', E: 'B', F: 'C' };
                          const nextCode = nextTerm === 'LONG'
                            ? (shortToLong[trade.FormCode] ?? trade.FormCode)
                            : (longToShort[trade.FormCode] ?? trade.FormCode);
                          updateTrade(entry.id, ti, { LongShort: nextTerm, FormCode: nextCode });
                        }}
                      >
                        <MenuItem value="SHORT">Short</MenuItem>
                        <MenuItem value="LONG">Long</MenuItem>
                      </Select>
                    </FormControl>
                    <FormControl size="small" sx={{ minWidth: 62 }}>
                      <InputLabel>Box</InputLabel>
                      <Select value={trade.FormCode} label="Box" onChange={(e) => updateTrade(entry.id, ti, { FormCode: e.target.value as Trade['FormCode'] })}>
                        {(trade.LongShort === 'LONG' ? ['D', 'E', 'F'] : ['A', 'B', 'C']).map((c) => (
                          <MenuItem key={c} value={c}>{c}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <IconButton onClick={() => removeTrade(entry.id, ti)} color="error" size="small"><DeleteIcon fontSize="small" /></IconButton>
                  </Box>
                  <Grid container spacing={0.75}>
                    <Grid size={{ xs: 6, sm: 2.5 }}>
                      <TextField label="Acquired" size="small" value={trade.DateAcquired} onChange={(e) => updateTrade(entry.id, ti, { DateAcquired: e.target.value })} fullWidth />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 2.5 }}>
                      <TextField label="Sold" size="small" value={trade.DateSold} onChange={(e) => updateTrade(entry.id, ti, { DateSold: e.target.value })} fullWidth />
                    </Grid>
                    <Grid size={{ xs: 4, sm: 2 }}>
                      <NumberField label="Proceeds" value={trade.Proceeds} onChange={(v) => updateTrade(entry.id, ti, { Proceeds: v })} fullWidth />
                    </Grid>
                    <Grid size={{ xs: 4, sm: 2 }}>
                      <NumberField label="Cost" value={trade.Cost} onChange={(v) => updateTrade(entry.id, ti, { Cost: v })} fullWidth />
                    </Grid>
                    <Grid size={{ xs: 4, sm: 1 }}>
                      <TextField label="Code" size="small" placeholder="W" value={trade.WashSaleCode} onChange={(e) => updateTrade(entry.id, ti, { WashSaleCode: e.target.value.toUpperCase() })} fullWidth />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 2 }}>
                      <NumberField label="Wash Sale" value={trade.WashSaleValue} onChange={(v) => updateTrade(entry.id, ti, { WashSaleValue: v })} fullWidth />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4 }}>
                      <NumberField
                        label="Taxed as pay (ESPP)" value={trade.OrdinaryIncome ?? 0}
                        onChange={(v) => updateTrade(entry.id, ti, { OrdinaryIncome: v })}
                        title="Part of the sale taxed as pay and not included in Cost (Form 3922)" fullWidth
                      />
                    </Grid>
                    {(trade.OrdinaryIncome ?? 0) !== 0 && (
                      <Grid size={{ xs: 6, sm: 8 }}>
                        <FormControlLabel
                          control={<Checkbox size="small" checked={trade.OrdinaryIncomeOnW2 ?? false} onChange={(e) => updateTrade(entry.id, ti, { OrdinaryIncomeOnW2: e.target.checked })} />}
                          label="Already on a W-2 (box 1)"
                        />
                      </Grid>
                    )}
                  </Grid>
                </Box>
              ))}
            </Box>
          </Box>
        ))}
        <Button startIcon={<AddIcon />} onClick={add1099} variant="outlined" size="small">
          Add 1099
        </Button>
      </AccordionDetails>
    </Accordion>
  );
}
