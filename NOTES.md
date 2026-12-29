# Notes

Non-obvious state, so nobody has to reverse-engineer it from git blame.

## 2026 is provisional (as of 2026-12-28)

- Mirrors taxes1040 `computation/forms_core_2026.py` and `forms/2026/notes.md`: federal numbers (Rev. Proc. 2025-32),
  NYS / NYC rate schedules (IT-2105-I 2026) and IT-196 thresholds (IT-196-I 2026) are final.
- `itemized_limitation_adjustment` (f6251) is a placeholder field name.
- There is no `public/forms/2026/`, so the PDF button is disabled for `PROVISIONAL_YEARS` (JSON downloads work).
  taxes1040 still waits for the final Schedule A, Form 8949 and IT-201 PDFs.
- Revisit when taxes1040 maps the final 2026 PDFs: copy `forms/2026/*` into `public/forms/2026/`, port the new
  config / field maps, drop `'2026'` from `PROVISIONAL_YEARS`, and copy the regenerated `tests/scenarios/2026/`.

## Prior-year fields: 0 and missing are different

`prior_year.itemized_deductions` is 0 when last year used the standard deduction, and undefined when unknown. A 1099-G
state refund with unknown values stops the computation with a message instead of guessing. `CarryoverSection` therefore
stores undefined, not 0, for blank fields.

## Bracket functions clamp at zero

The TS bracket functions return 0 for amounts <= 0 (pre-existing in this port); the Python ones extrapolate
(negative tax for a negative NY taxable income). All taxes1040 scenarios and the marginal-rate cross-check still
match, but an input with NY deductions above NY AGI could differ from the Python output.
