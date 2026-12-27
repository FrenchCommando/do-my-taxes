import { useState, useEffect } from 'react';
import { TextField } from '@mui/material';
import type { TextFieldProps } from '@mui/material';

type NumberFieldProps = Omit<TextFieldProps, 'onChange'> & {
  value: number;
  onChange: (value: number) => void;
};

export default function NumberField({ value, onChange, ...props }: NumberFieldProps) {
  const [text, setText] = useState<string>(() => (value ? String(value) : ''));
  const [focused, setFocused] = useState(false);

  // Sync external updates (import, reset, etc.) when not actively typing an intermediate string like "-" or "1."
  useEffect(() => {
    if (!focused) {
      setText(value ? String(value) : '');
    }
  }, [value, focused]);

  return (
    <TextField
      type="number"
      size="small"
      value={text}
      placeholder="0"
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        const parsed = parseFloat(text);
        const normalized = Number.isFinite(parsed) ? parsed : 0;
        setText(normalized ? String(normalized) : '');
        if (normalized !== value) onChange(normalized);
      }}
      onChange={(e) => {
        const raw = e.target.value;
        setText(raw);
        if (raw === '' || raw === '-' || raw === '.' || raw === '-.') {
          if (value !== 0) onChange(0);
          return;
        }
        const parsed = parseFloat(raw);
        if (Number.isFinite(parsed)) onChange(parsed);
      }}
      slotProps={{
        inputLabel: { shrink: true },
        input: {
          sx: {
            '& input::placeholder': { color: 'text.disabled', opacity: 1 },
          },
        },
      }}
      {...props}
    />
  );
}
