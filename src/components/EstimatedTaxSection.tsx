import {
  Accordion, AccordionSummary, AccordionDetails,
  Typography, Button, TextField, IconButton, Box, Grid,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useTaxStore } from '../store/taxStore';
import NumberField from './NumberField';
import type { EstimatedPayment } from '../types/input';

interface PaymentListProps {
  title: string;
  addLabel: string;
  help?: string;
  payments: EstimatedPayment[];
  dateRequired?: boolean; // the date decides the year the payment is deducted
  onAdd: () => void;
  onUpdate: (index: number, data: Partial<EstimatedPayment>) => void;
  onRemove: (index: number) => void;
}

function PaymentList({ title, addLabel, help, payments, dateRequired = false, onAdd, onUpdate, onRemove }: PaymentListProps) {
  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="subtitle2">{title} ({payments.length})</Typography>
        <Button startIcon={<AddIcon />} onClick={onAdd} variant="outlined" size="small">
          {addLabel}
        </Button>
      </Box>
      {help && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>{help}</Typography>
      )}
      {payments.map((payment, index) => {
        const dateMissing = dateRequired && payment.Amount !== 0 && !payment.Date;
        return (
          <Box key={index} sx={{ display: 'flex', gap: 0.75, mb: 0.5, alignItems: 'flex-start' }}>
            <TextField
              label="Date" size="small" type="date"
              // taxes1040 files use YYYY/MM/DD
              value={payment.Date.replaceAll('/', '-')}
              onChange={(e) => onUpdate(index, { Date: e.target.value })}
              error={dateMissing} helperText={dateMissing ? 'Needed to deduct it' : undefined}
              slotProps={{ inputLabel: { shrink: true } }} sx={{ width: 145 }}
            />
            <NumberField label="Amount" value={payment.Amount} onChange={(v) => onUpdate(index, { Amount: v })} sx={{ flex: 1 }} />
            <IconButton onClick={() => onRemove(index)} color="error" size="small"><DeleteIcon fontSize="small" /></IconButton>
          </Box>
        );
      })}
    </>
  );
}

export default function EstimatedTaxSection() {
  const { EstimatedIncomeTax, PriorYearStateTaxPaid, year } = useTaxStore((s) => s.input);
  const {
    addEstimatedPayment, updateEstimatedPayment, removeEstimatedPayment,
    addPriorYearStateTax, updatePriorYearStateTax, removePriorYearStateTax,
  } = useTaxStore();
  const total = EstimatedIncomeTax.Federal.length + EstimatedIncomeTax.State.length + PriorYearStateTaxPaid.length;

  return (
    <Accordion defaultExpanded={total > 0}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="h6" sx={{ opacity: total > 0 ? 1 : 0.5 }}>
          Estimated Tax Payments ({total})
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Grid container spacing={1}>
          <Grid size={{ xs: 12, md: 6 }}>
            <PaymentList
              title="Federal" addLabel="Add Federal" payments={EstimatedIncomeTax.Federal}
              onAdd={() => addEstimatedPayment('Federal')}
              onUpdate={(index, data) => updateEstimatedPayment('Federal', index, data)}
              onRemove={(index) => removeEstimatedPayment('Federal', index)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <PaymentList
              title="State" addLabel="Add State" payments={EstimatedIncomeTax.State} dateRequired
              onAdd={() => addEstimatedPayment('State')}
              onUpdate={(index, data) => updateEstimatedPayment('State', index, data)}
              onRemove={(index) => removeEstimatedPayment('State', index)}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <PaymentList
              title={`${Number(year) - 1} state tax paid in ${year}`} addLabel="Add Payment"
              help="January estimated payment or balance due with last year's NY return: deducted this year, not a payment of this year's tax."
              payments={PriorYearStateTaxPaid} dateRequired
              onAdd={addPriorYearStateTax} onUpdate={updatePriorYearStateTax} onRemove={removePriorYearStateTax}
            />
          </Grid>
        </Grid>
      </AccordionDetails>
    </Accordion>
  );
}
