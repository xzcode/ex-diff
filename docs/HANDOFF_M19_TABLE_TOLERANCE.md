# M19 table precision rules

Based on merged M17/M18. Explicit per-column absolute tolerance, exact BigInt arithmetic for plain decimals up to 4096 characters, no tolerance on key/ignored/unpaired columns, no silent treatment of nonnumeric or unsupported values. Distinct count and cell styling, persisted settings. Preserve existing within-tolerance values during row merge; explicit cell copy remains available. New regression tests for precision, missing values, persistence and UI. CI/native acceptance pending. No extra workspace or sync feature.
