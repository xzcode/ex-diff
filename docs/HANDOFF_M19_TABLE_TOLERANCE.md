# M19 table precision rules

Based on merged M17/M18. Explicit per-column absolute tolerance, exact BigInt arithmetic for plain decimals up to 4096 characters, no tolerance on key/ignored/unpaired columns, no silent treatment of nonnumeric or unsupported values. Distinct count and cell styling, persisted settings. Preserve existing within-tolerance values during row merge; explicit cell copy remains available. New regression tests for precision, missing values, persistence and UI. CI/native acceptance pending. No extra workspace or sync feature.

Initial CI 48782908696: Rust, 70 frontend unit tests and the production build passed; browser failure was caused by asserting a tolerated-only row remains in the significant-differences-only view. The corrected acceptance checks both that it is excluded there and that the original two values and tolerance label are visible in the full view. No relaxation of numeric equality or merge safety.

Follow-up M19 text rule: explicit JSONC comment filtering in both native and browser text engines. Strict JSON syntax after lexical masking, no generic comment regex, preserves strings/escaping, source ranges and non-comment whitespace. Trailing commas and malformed input rejected. No source writes or changes to raw editor merge. Added native/TS regression and Chromium file-picker tests; verify CI before integration.
