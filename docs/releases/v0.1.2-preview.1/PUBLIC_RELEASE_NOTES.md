# EX Diff v0.1.2-preview.1

This preview consolidates M17–M21 on the verified 0.1.2 source commit `4a6d92ad89e6d35efa93f05ccf90be3b8d73d806`.

## What's new

- Text: first/last difference navigation, redo, find/replace, focused pane indicator, configurable difference shortcuts and persistent per-session views.
- Tables: composite keys, ignored column values, raw cell search, exact per-column decimal absolute tolerance and separate ignored/tolerated counts. Existing ignored and within-tolerance destination values are preserved on row merge.
- Folders: combined file-type/path/extension/status filters, full virtual-list difference navigation, explicit full/filtered HTML and JSON reports.
- JSONC: optional comment-aware comparison for valid JSON plus line/block comments; quoted strings and original line coordinates remain intact. Invalid syntax and trailing commas are rejected.
- Performance: lazy initialization of restored tabs, coalesced autosaves, serialized latest-pending text/structured comparisons, cached line counts, logarithmic difference lookup. No new tab or file capacity limit.
- Twelve UI languages and EX Brand V2.4 application icons.

## 中文更新

- 文本对比：首末差异、重做、查找替换、当前编辑区高亮、差异快捷键配置和会话视图记忆。
- 表格对比：组合主键、忽略指定列、单元格搜索、按列精确十进制绝对容差与独立统计。合并已有行时保留目标侧忽略列和容差内原值。
- 目录对比：组合筛选、虚拟列表差异导航、全量/筛选结果 HTML 和 JSON 报告。
- JSONC：可选注释比较规则，保留字符串与原始行坐标，无效 JSON 或尾随逗号报错。
- 性能：延迟初始化恢复的会话、合并自动保存、比较任务单飞与最新待处理、缓存行数、二分差异定位。
- 保留十二种语言、现有工作区及品牌图标。不引入数据库或 SSH/SFTP 同步。

## Downloads and verification

Windows x64 NSIS/MSI, Linux x64 DEB/AppImage, universal macOS DMG/APP ZIP (Intel and Apple Silicon), standalone CLI archives and optional system integration. Verify `SHA256SUMS.txt` before installing.

- [Build and installed acceptance](https://github.com/xzcode/ex-diff/actions/runs/49199951839): passed.
- [Current-version upgrade and release preflight](https://github.com/xzcode/ex-diff/actions/runs/49531785128): passed on Windows NSIS, Linux DEB and macOS universal APP; preserved existing preferences, named session, unsaved drafts and 16 inactive sessions. Browser 128-tab restoration passed in the build run.
- Published binaries are the previously tested candidate artifacts, not freshly rebuilt.
- Preview limitations: MSI/AppImage upgrade, Finder/DMG replacement and actual Intel hardware execution are distinct from the smoke tests. Windows installers are unsigned; macOS ad-hoc signing is not Apple notarization. No measured memory or latency benchmark is claimed. Ordinary comparisons and folder reports remain memory-based; reports may expose sensitive paths. Databases and SSH/SFTP comparisons are read-only.

[Full changelog](https://github.com/xzcode/ex-diff/blob/4a6d92ad89e6d35efa93f05ccf90be3b8d73d806/CHANGELOG.md)
