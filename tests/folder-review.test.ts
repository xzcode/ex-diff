import {describe,expect,it} from 'vitest'
import type {DirectoryEntry,DirectoryResult,FileInfo} from '../src/contracts'
import {findRenameCandidates} from '../src/lib/renames'
import {countEntries,defaultReviewOptions,reviewRows,differenceIndex,makeFolderReport,folderReportHtml} from '../src/lib/folder-review'

const file=(size:number,fingerprint='hash'):FileInfo=>({kind:'file',size,modifiedMs:42,fingerprint})
const dir:FileInfo={kind:'directory',size:0,modifiedMs:null,fingerprint:null}
const link:FileInfo={kind:'symlink',size:4,modifiedMs:42,fingerprint:null}
const entry=(relativePath:string,status:DirectoryEntry['status'],left:FileInfo|null,right:FileInfo|null,error:string|null=null):DirectoryEntry=>({relativePath,status,left,right,error})
const entries=[
  entry('docs/readme.MD','same',file(3),file(3)),
  entry('docs/data.json','different',file(7),file(9)),
  entry('folder.txt','leftOnly',dir,null),
  entry('mixed.csv','conflict',dir,file(8)),
  entry('links/archive.tar.gz','rightOnly',null,link),
  entry('old/name.txt','leftOnly',file(12,'unique'),null),
  entry('new/name.log','rightOnly',null,file(12,'unique')),
  entry('backup/archive.tar.gz','different',file(100),file(101)),
  entry('literal/<script>.txt','error',null,null,'Cannot read <script>alert(1)</script> & "quoted"'),
]
const moves=findRenameCandidates(entries)
const moveMap=new Map(moves.flatMap(m=>[[m.left.relativePath,m],[m.right.relativePath,m]] as const))
const review=(patch:Partial<typeof defaultReviewOptions>)=>reviewRows(entries,{...defaultReviewOptions,...patch},moveMap)
describe('folder review filters and navigation',()=>{
  it('combines status, kind, path and exact case-insensitive suffix without treating a directory or link as a file',()=>{
    expect(review({status:'changed',kind:'file',extensions:'.JSON, *.CSV'}).map(e=>e.relativePath)).toEqual(['docs/data.json','mixed.csv'])
    expect(review({kind:'directory',extensions:'txt'})).toEqual([])
    expect(review({extensions:'tar.gz'}).map(e=>e.relativePath)).toEqual(['backup/archive.tar.gz'])
    expect(review({kind:'symlink'}).map(e=>e.relativePath)).toEqual(['links/archive.tar.gz'])
    expect(review({status:'all',extensions:'md'}).map(e=>e.relativePath)).toEqual(['docs/readme.MD'])
    expect(review({status:'moves',query:'NEW/NAME',extensions:'log'}).map(e=>e.relativePath)).toEqual(['new/name.log','old/name.txt'])
    expect(review({status:'error'})).toEqual([entries[8]])
    expect(countEntries(entries)).toEqual({same:1,different:2,leftOnly:2,rightOnly:2,conflict:1,error:1})
  })
  it('sorts a copy and uses the full filtered list when moving between differences',()=>{
    const ordered=review({sort:'right',descending:true})
    expect(ordered[0].relativePath).toBe('backup/archive.tar.gz')
    expect(entries[0].relativePath).toBe('docs/readme.MD')
    const list=Array.from({length:6000},(_,i)=>entry('file-'+i,i===1||i===5988?'different':'same',file(1),file(1)))
    expect(differenceIndex(list,'','first')).toBe(1)
    expect(differenceIndex(list,'','last')).toBe(5988)
    expect(differenceIndex(list,'file-1','next')).toBe(5988)
    expect(differenceIndex(list,'file-5988','next')).toBe(1)
    expect(differenceIndex(list,'file-4000','previous')).toBe(1)
    expect(differenceIndex(list,'','previous')).toBe(5988)
    expect(differenceIndex([list[0]],'','next')).toBe(-1)
    expect(differenceIndex([],'','last')).toBe(-1)
  })
})
describe('folder report',()=>{
  const result:DirectoryResult={leftRoot:'/tmp/<left>',rightRoot:'/tmp/right & other',entries}
  const comparison={method:'metadata' as const,showHidden:false,respectGitignore:true,excludes:['<private>','*.bak']}
  it('exports explicit full or filtered scope with distinct accurate counts and unchanged underlying entries',()=>{
    const options={...defaultReviewOptions,status:'changed' as const,extensions:'json'}
    const filtered=makeFolderReport(result,comparison,options,'filtered',moves,'2026-12-11T10:00:00Z')
    expect(filtered.totalEntries).toBe(9)
    expect(filtered.includedEntries).toBe(1)
    expect(filtered.includedCounts.different).toBe(1)
    expect(filtered.allCounts.different).toBe(2)
    expect(filtered.possibleMoves).toEqual([])
    const full=makeFolderReport(result,comparison,options,'all',moves,'2026-12-11T10:00:00Z')
    expect(full.includedEntries).toBe(9)
    expect(full.possibleMoves).toEqual([{left:'old/name.txt',right:'new/name.log'}])
    expect(full.comparison).toEqual(comparison)
    full.entries[0].relativePath='modified report copy'
    expect(result.entries[0].relativePath).toBe('docs/readme.MD')
  })
  it('produces a readable static HTML table, escapes all paths, filters and diagnostic strings',()=>{
    const report=makeFolderReport(result,comparison,{...defaultReviewOptions,query:'<script>'},'all',moves,'2026-12-11T10:00:00Z')
    const html=folderReportHtml(report)
    expect(html).toContain('<table>')
    expect(html).toContain('Size and modification time (estimate)')
    expect(html).toContain('All entries · 9')
    expect(html).toContain('Included entries · 9')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;quoted&quot;')
    expect(html).toContain('/tmp/&lt;left&gt;')
    expect(html).toContain('&lt;private&gt;')
    expect(html).not.toContain('<script>')
    expect(html).toContain('Content-Security-Policy')
  })
})
