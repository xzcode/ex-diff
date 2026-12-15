# M21 performance and release readiness

Verified M20 PR #7 merged at f7050a4. M19 master workflow 49196639815 failed only in apt prerequisites (unrelated Microsoft package feed returned 403); all three desktop builds passed. CI runner source handling is narrowly scoped to that optional feed and retries downloads without disabling signature checks.

Restore the full session list but mount only the visited workspaces; no eviction of visited views, no new tab or file limit. Autosave serializes the current state at drain time and coalesces pending requests; close still waits for its requested save and failed writes report errors. Ordinary text/structured IPC comparison is serial per session, latest pending request wins; stale result guards are retained, and in-flight work is not canceled. Line counts are cached across cursor updates; cursor hunk lookup preserves former lower-bound behavior using O(log n) search. These changes reduce algorithmic work and queued snapshots but are not a measured memory/latency benchmark.

Added deterministic tests (1000 pending saves, failure recovery, 100 pending comparisons, mixed newlines, 150000 hunks) and real browser restoration fixture (128 tabs cloned from a sample session). Existing merge/undo and browser recovery tests remain. Native UI performance and final CI still need acceptance; no release authorized.

Prepare 0.1.2 candidate metadata across npm, Cargo, Tauri and lockfiles; the CI identity check validates all manifests before core tests. Latest published release remains v0.1.1-preview.3. No new release tag or publication workflow is triggered by this PR.

2026-12-15: M21 merged at 4a6d92a. Candidate run 49199951839 passed every build and installed acceptance job, including Linux upgrade from 0.1.0 and browser recovery of 128 tabs. Publication was skipped as intended. The readiness branch tests existing public preview.3 to the exact candidate artifacts, retaining inactive session drafts, and computes unpublished release asset hashes. This is not a new feature milestone or publication. See docs/releases/v0.1.2-preview.1/RELEASE_NOTES.md.
