# M17 competitor-driven refinements

Base: master `a6ecb5bdc824998de6bca7106b88c064c4da378a`, public preview.3 (EX Brand V2.4). Scope: refine existing comparison/merge experience, no database/SFTP synchronization or new workspaces.

## Reference review

- [Beyond Compare feature list](https://www.scootersoftware.com/kb/feature_compare): table key columns, unimportant columns, numeric/date tolerances, filtered difference views and reports.
- [WinMerge file comparison manual](https://manual.winmerge.org/en/Compare_files.html): active pane, first/last difference, find/replace, undo/redo and go-to.
- [Meld text filters](https://gnome.pages.gitlab.gnome.org/meld/help/text-filters.html) and [file filters](https://gnome.pages.gitlab.gnome.org/meld/help/file-filters.html): distinguish display filtering from comparison rules; preserve original text.

## First batch

- Composite exact typed keys use collision-safe JSON tuples, preserve single-key semantics, reject empty/duplicate key tuples.
- Explicit matched non-key column rules count suppressed value differences separately. Missing rows/columns remain significant; invalid or stale ignored IDs fail closed. Existing row merge retains ignored target values, new row append copies all mapped values, explicit single-cell copy remains possible.
- Case-insensitive substring search includes original values from both sides, row/key text, including ignored values. Existing changed-only filter remains independently controlled.
- Text first/last difference, redo, focused pane and find/replace use original Monaco models. No automatic writes.
- Optional workspace fields and append-only locale catalogs maintain old workspace schema and all 12 locales. Added focused unit and Chromium tests.

Next: numerical tolerance per selected column with precise decimal handling, richer folder reporting and useful text/filter refinements. These remain planned. Workbooks still compare stored cell values, not native formatting/formulas; no new dependencies. CI results must be recorded before merge/release.

## Initial browser acceptance

Run 48767992203 passed Rust, frontend build and unit tests, but timed out on the replace-widget selector. The captured failure screenshot shows the Find and Replace widget visibly expanded; the selector expected a class absent in Monaco 0.55. Use the visible Replace input placeholder instead. This is an acceptance-selector correction; the rerun must still verify actual behavior and remaining new tests.
