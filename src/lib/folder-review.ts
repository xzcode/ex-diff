import type { DirectoryEntry, DirectoryOptions, DirectoryResult, EntryStatus } from '../contracts'
import type { RenameCandidate } from './renames'

export type ReviewStatus = EntryStatus | 'all' | 'changed' | 'moves'
export type ReviewKind = 'all' | 'file' | 'directory' | 'symlink'
export type ReviewSort = 'path' | 'status' | 'left' | 'right'
export interface FolderReviewOptions {
  status: ReviewStatus
  kind: ReviewKind
  query: string
  extensions: string
  sort: ReviewSort
  descending: boolean
}
export type StatusCounts = Record<EntryStatus, number>
export const defaultReviewOptions: FolderReviewOptions = {status:'all',kind:'all',query:'',extensions:'',sort:'path',descending:false}
export const statusLabels: Record<EntryStatus,string> = {same:'Identical',different:'Modified',leftOnly:'Left only',rightOnly:'Right only',conflict:'Type conflict',error:'Read error'}
export function countEntries(entries:readonly DirectoryEntry[]):StatusCounts {
  const counts:StatusCounts={same:0,different:0,leftOnly:0,rightOnly:0,conflict:0,error:0}
  for(const entry of entries)counts[entry.status]++
  return counts
}
export function reviewRows(entries:readonly DirectoryEntry[],options:FolderReviewOptions,moves:ReadonlyMap<string,RenameCandidate>):DirectoryEntry[]{
  const query=options.query.toLowerCase()
  const extensions=options.extensions.split(/[,;\s]+/).map(s=>s.trim().toLowerCase().replace(/^\*?\./,'')).filter(Boolean)
  const matches=(entry:DirectoryEntry)=>{
    if(options.status!=='all'&&(options.status==='changed'?entry.status==='same':options.status==='moves'?!moves.has(entry.relativePath):entry.status!==options.status))return false
    const kinds=[entry.left?.kind,entry.right?.kind]
    if(options.kind!=='all'&&!kinds.includes(options.kind))return false
    const move=moves.get(entry.relativePath)
    const paths=move?[entry.relativePath,move.left.relativePath,move.right.relativePath]:[entry.relativePath]
    if(query&&!paths.some(path=>path.toLowerCase().includes(query)))return false
    if(extensions.length&&(!kinds.includes('file')||!paths.some(path=>{
      const name=path.split('/').at(-1)!.toLowerCase()
      return extensions.some(ext=>name.endsWith('.'+ext))
    })))return false
    return true
  }
  const dir=options.descending?-1:1
  return entries.filter(matches).sort((a,b)=>{
    const path=a.relativePath.localeCompare(b.relativePath)
    if(options.sort==='path')return dir*path
    if(options.sort==='status')return dir*(a.status.localeCompare(b.status)||path)
    return dir*((a[options.sort]?.size??-1)-(b[options.sort]?.size??-1)||path)
  })
}
// Navigation refers to the complete filtered list, not just mounted virtual rows.
export function differenceIndex(rows:readonly DirectoryEntry[],selected:string,direction:'first'|'last'|'previous'|'next'):number{
  if(!rows.length)return -1
  const start=rows.findIndex(row=>row.relativePath===selected)
  if(direction==='first')return rows.findIndex(row=>row.status!=='same')
  if(direction==='last'){
    for(let i=rows.length-1;i>=0;i--)if(rows[i].status!=='same')return i
    return -1
  }
  const step=direction==='next'?1:-1
  const anchor=start<0?(step===1?-1:0):start
  for(let n=1;n<=rows.length;n++){
    const i=(anchor+step*n+rows.length*2)%rows.length
    if(rows[i].status!=='same')return i
  }
  return -1
}
export function makeFolderReport(result:DirectoryResult,comparison:DirectoryOptions,options:FolderReviewOptions,scope:'all'|'filtered',moves:readonly RenameCandidate[],generatedAt:string) {
  const moveByPath=new Map(moves.flatMap(move=>[[move.left.relativePath,move],[move.right.relativePath,move]] as const))
  const included=scope==='all'?result.entries:reviewRows(result.entries,options,moveByPath)
  const includedPaths=new Set(included.map(e=>e.relativePath))
  return {
    schemaVersion:1,kind:'folder-comparison',generatedAt,
    leftRoot:result.leftRoot,rightRoot:result.rightRoot,
    comparison:{...comparison,excludes:[...comparison.excludes]},
    scope,view:{...options},
    totalEntries:result.entries.length,includedEntries:included.length,
    allCounts:countEntries(result.entries),includedCounts:countEntries(included),
    possibleMoves:moves.filter(move=>includedPaths.has(move.left.relativePath)||includedPaths.has(move.right.relativePath)).map(move=>({left:move.left.relativePath,right:move.right.relativePath})),
    entries:included.map(entry=>({...entry,left:entry.left?{...entry.left}:null,right:entry.right?{...entry.right}:null})),
  }
}
export type FolderReport=ReturnType<typeof makeFolderReport>
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!))
export function folderReportHtml(report:FolderReport):string {
  const esc=(value:unknown)=>escape(String(value??'—'))
  const summaries=(counts:StatusCounts)=>Object.entries(counts).map(([status,n])=>'<span class="stat '+status+'">'+esc(statusLabels[status as EntryStatus])+': <b>'+n+'</b></span>').join('')
  const field=(label:string,value:unknown)=>'<dt>'+escape(label)+'</dt><dd>'+esc(value)+'</dd>'
  const rows=report.entries.map(e=>'<tr><td class="path">'+escape(e.relativePath)+'</td><td class="'+e.status+'">'+escape(statusLabels[e.status])+'</td><td>'+esc(e.left?.kind)+'</td><td class="num">'+esc(e.left?.kind==='file'?e.left.size:null)+'</td><td>'+esc(e.right?.kind)+'</td><td class="num">'+esc(e.right?.kind==='file'?e.right.size:null)+'</td><td>'+esc(e.error)+'</td></tr>').join('')
  const moves=report.possibleMoves.map(m=>'<li><code>'+escape(m.left)+'</code> ↔ <code>'+escape(m.right)+'</code></li>').join('')
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>EX Diff · Folder comparison</title><style>body{font:14px/1.5 system-ui,sans-serif;background:#f5f7fa;color:#1e293b;margin:24px auto;max-width:1320px;padding:0 20px}h1{font-size:25px;margin-bottom:6px}h2{font-size:18px;margin-top:24px}.muted{color:#526174}dl{display:grid;grid-template-columns:150px 1fr;gap:6px 12px;margin:12px 0 20px}dt{color:#526174}dd{margin:0;overflow-wrap:anywhere}.summary{display:flex;flex-wrap:wrap;gap:8px}.stat{background:white;border:1px solid #d7dee8;border-radius:5px;padding:6px 10px}.different,.conflict{color:#8a4b0a}.leftOnly,.error{color:#a8273d}.rightOnly{color:#14734f}.wrap{overflow:auto;border:1px solid #d7dee8;border-radius:6px;background:#fff}table{border-collapse:collapse;width:100%;min-width:800px}th,td{padding:8px 10px;text-align:left;border-bottom:1px solid #d7dee8;vertical-align:top}th{background:#e8edf4;white-space:nowrap}tr:nth-child(even){background:#f6f8fb}.path,code{font-family:ui-monospace,monospace;overflow-wrap:anywhere}.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}@media print{body{padding:0;margin:0}table{min-width:0}tr{break-inside:avoid}.wrap{overflow:visible}}</style></head><body><h1>EX Diff · Folder comparison</h1><p class="muted">Read-only comparison snapshot · '+esc(report.generatedAt)+'</p><dl>'+
    field('Left folder',report.leftRoot)+field('Right folder',report.rightRoot)+field('Comparison method',report.comparison.method==='content'?'Content hashes':'Size and modification time (estimate)')+field('Hidden files',report.comparison.showHidden?'Included':'Excluded')+field('Respect .gitignore',report.comparison.respectGitignore?'Yes':'No')+field('Exclusions',report.comparison.excludes.join(', ')||'None')+field('Report scope',report.scope==='all'?'All comparison entries':'Filtered review entries')+field('Review filters',JSON.stringify(report.view))+'</dl><h2>All entries · '+report.totalEntries+'</h2><div class="summary">'+summaries(report.allCounts)+'</div><h2>Included entries · '+report.includedEntries+'</h2><div class="summary">'+summaries(report.includedCounts)+'</div><p class="muted">Display filters do not change comparison or synchronization rules. Possible moves are unique equal-content candidates, not confirmed renames.</p>'+(moves?'<h2>Possible moves</h2><ul>'+moves+'</ul>':'')+'<h2>Results</h2><div class="wrap"><table><thead><tr><th>Relative path</th><th>Status</th><th>Left type</th><th>Left bytes</th><th>Right type</th><th>Right bytes</th><th>Read error</th></tr></thead><tbody>'+rows+'</tbody></table></div></body></html>'
}
