# M20 review preferences

Based independently on verified master af2a638 (M19 table tolerance); PR #6 JSONC is separate. Four navigation actions configurable among F7/F8/F9 and Shift variants or disabled, with strict unique bindings, scoped capture routing, dynamic help/tooltip labels and no global change to save/open/undo. Text session view optional fields remain compatible with old v1 workspaces and named snapshots; layout, collapse, syntax, wrapping override and context count persist without dirtying files. Reset restores defaults and global wrap inheritance. Browser tests exercise key events, conflict options, actual controls, reload and reset. Tests and native acceptance pending. No release or additional workspace.

M19 PR #6 passed CI and merged at 289c270. M20 now includes the accepted JSONC engine, append-only catalogs (M19 entries followed by M20 entries), both browser acceptance blocks, and validated workspace fields. The integrated commit still requires CI before merge.
