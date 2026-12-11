# M18 folder review

Stacked on M17 comparison refinements. The accepted public baseline remains preview.3, EX Brand V2.4.

- Status, entry type, path and extension filters apply to an already-computed folder result. Compound suffixes and unique equal-content move hints are supported; type conflicts remain visible when either side matches the selected type.
- Full filtered-list navigation works with virtualized rows, without scanning the DOM or limiting entry count. Resetting display filters does not modify scan exclusions or local sync planning.
- Full or filtered JSON/English static HTML reports include a separate full/selected summary, scan method and settings, source roots, entry metadata and possible move candidates. HTML content is escaped and has no active external content. Reports contain metadata/paths, not file contents; export uses the existing native no-clobber text save. It is memory-based, not a streaming large-directory exporter.
- Report export requires native result data. Chromium verifies controls and native-only boundaries rather than inventing desktop results; pure tests exercise filtering, navigation across 6000 entries, counts, report scope, and escaping. Native manual report/virtual-list interaction still needs acceptance.
- No new workspaces, dependencies, database sync or SSH/SFTP writes. Do not release until CI succeeds.
