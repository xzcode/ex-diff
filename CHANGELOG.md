# Changelog

## Unreleased — M21 resource use

- Lazy initialization of restored workspaces; keep visited editors alive for undo and native/browser result ownership.
- Coalesced workspace autosaves and serialized ordinary text/structured comparison queues with revision guards.
- Cache line counts without allocating a line array and use binary search for cursor-to-hunk navigation.
- Add 128-tab browser acceptance and deterministic large-input/coalescing tests; improve hosted Linux CI package-source resilience.

## Unreleased — M20 review preferences

- Configurable first/previous/next/last difference shortcuts for text and folder compare, duplicate prevention and reset; existing F7 defaults retained.
- Context-aware key routing, current shortcut hints and help, per-session text view restoration and reset with optional wrapping override.
- Twelve-language labels and regression coverage; no new comparison workspace or remote/database writes.

## Unreleased — M19 precise comparison rules

- Per-column exact decimal numeric tolerance, separate tolerated counts and preserved within-tolerance merge targets.
- Opt-in JSONC comment filtering for valid JSON with line/block comments, protecting string values, token boundaries and original line coordinates.
- Preserve raw Monaco diff and merge semantics; reject malformed JSONC or trailing commas instead of claiming equality. Backward-compatible preferences, twelve-language controls and targeted acceptance coverage.

## Unreleased — M18 folder review

- Combine directory status, entry type, relative-path and extension filters; reset the review without changing scan or sync rules.
- Navigate first/previous/next/last differences across the full virtualized list; highlight selected entries.
- Export full or filtered folder snapshots as JSON or readable standalone HTML, with explicit scope, counts, safe HTML escaping and native no-overwrite output.
- Invalidate previous comparison results when a new scan begins or synchronization fails. Twelve-language controls and focused regression tests.

## Unreleased — M17 comparison refinements

- Composite table keys, explicit non-key column value exclusions and separate ignored difference counts.
- Search raw table cell contents, rows and keys; preserve ignored target values when merging existing rows.
- First/last difference navigation, redo, focused pane styling and Find and Replace in text compare.
- Persist optional table rules with backward-compatible workspace validation and twelve-language labels.

## 0.1.1-preview.2

- Rename the public product to EX Diff and update the canonical repository to `xzcode/ex-diff`.
- Preserve existing application, workspace, CLI and file-association identifiers.
- Refine theme readability, comparison canvas sizing and independently scrollable source panels.
- Keep the active tab visible when filenames change its title or the window is resized.
- Keep database and SSH/SFTP comparisons read-only; no remote or database synchronization.

- Declare Linux DEB replacement, conflict and compatibility metadata for the former `diff-ex` package; require a real old-package upgrade check before publication.

### Editing and large data

- Native length-preserving binary copy editing with full source fingerprint and atomic no-overwrite export.
- Detached table cell/row editing, keyed merges, add/delete rows, undo/redo, UTF-8 CSV/TSV export and local draft recovery.
- Twelve-language editing controls and regression coverage.
- Disk-backed database comparison with streamed ingestion, bounded page summaries, on-demand details and full streaming report exports.
- Read-only positional UTF-8 large-text comparison and CLI, line previews, line navigation, cancellation and temporary index ownership.

## 0.1.0-preview.1 — first public preview

- Offline text/code, recursive folder, JSON/YAML/XML, binary, raster image and CSV/Excel comparisons.
- Conservative three-way text merge and ZIP/TAR/GZIP/7z comparison.
- Git revisions and working tree, pinned read-only SSH/SFTP, Word/PDF extraction and optional PDF raster comparison.
- Read-only SQLite, MySQL/MariaDB, PostgreSQL and MongoDB relation comparison; CLI and batch reports.
- Five themes, twelve UI languages, local workspace recovery.
- Type-aware desktop file opens, single-instance request forwarding, `.diffexbatch` import/export and optional OS context menus.
- Reduced duplicate indexing allocations and cooperative pixel comparison.

Historical 0.1.0 preview limitations: full large-file streaming text/record indexes, complete Word rendering, OCR and advanced local merge features were incomplete. Database and remote write-back are intentionally outside the current product scope. Legacy DOC requires antiword and rendered PDF comparison requires Poppler. Windows installers are unsigned; macOS uses ad-hoc signing, not Apple notarization. Verify SHA-256 before installation and review the relevant OS security prompt. The Linux DEB install/start workflow and platform package checks are recorded in CI; do not infer full installed Windows/macOS UI acceptance from package builds.
