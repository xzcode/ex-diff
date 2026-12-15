# EX Diff v0.1.2-preview.1 — release candidate

Not published as of 2026-12-15. Candidate source: `4a6d92ad89e6d35efa93f05ccf90be3b8d73d806`. [Build and installed acceptance 49199951839](https://github.com/xzcode/ex-diff/actions/runs/49199951839) succeeded on Windows x64, Linux x64 and universal macOS. Do not describe this as an available public release until the version tag and release assets exist.

## What's new

- Text: first/last difference, redo, find/replace, active pane indicator, configurable difference navigation keys and saved per-session views.
- Spreadsheet: composite keys, ignored column values, raw value search, per-column exact plain-decimal absolute tolerance and separate tolerated/ignored counts. Existing ignored or tolerated target values are preserved during row merge.
- Folder: combined review filters, difference navigation through the full virtualized result, explicit all/filtered static HTML and JSON reports.
- JSONC: optional comment-aware text comparison, preserving quoted strings, source coordinates and raw merge behavior; rejects malformed JSON and trailing commas.
- Performance: lazy mounting of restored sessions, coalesced autosaves, serialized latest-pending comparisons, cached line counts and logarithmic hunk lookup. No arbitrary new tab/file limits.
- Twelve UI languages, existing EX Brand V2.4 icon, consistent 0.1.2 metadata.

## 中文更新说明

- 文本：首末差异定位、重做、查找替换、当前编辑区高亮、可配置差异导航快捷键及会话视图记忆。
- 表格：组合主键、忽略指定列值、单元格搜索、按列精确十进制绝对容差和独立统计。合并已有行时保留目标侧忽略列和容差内原值。
- 目录：组合筛选、虚拟列表差异导航、全量/筛选结果 HTML 与 JSON 报告。
- JSONC：可选注释规则，保留字符串和原始行坐标；无效 JSON 或尾随逗号报错。
- 性能：会话延迟初始化、合并自动保存、比较任务单飞与最新待处理、行数缓存和二分定位；不增加人为容量限制。
- 保留已有产品范围和十二种语言，不开发数据库或 SSH/SFTP 同步。

## Acceptance and limitations

The candidate passed three-platform installation smoke tests, Linux upgrade from the original 0.1.0 package and browser recovery of 128 tabs. The separate final readiness workflow verifies the public preview.3 installer hashes against the release asset digests, checks 0.1.2 artifact names and checksums and verifies old workspace recovery including 16 inactive draft sessions, without rebuilding or publishing. Results remain pending until the workflow completes. Windows NSIS and Linux DEB upgrade are distinct from MSI/AppImage; macOS verifies universal APP launch and data restoration, not a physical Intel Mac or Finder/DMG replacement. Windows is unsigned and macOS is ad-hoc signed, not notarized. No measured memory/latency benchmark is claimed. Reports and ordinary comparisons use memory; folder reports may expose sensitive paths.

Candidate artifacts are linked in the successful build run. This branch must not create a release, alter old release assets or publish a tag.
