import { describe, expect, it } from 'vitest'
import { countBytes, emptyStats } from '../src/lib/asset-io'
import { compareRaster, rasterMime, type Raster } from '../src/lib/image-diff'
import { parseDelimited, decodeDelimited, compareTables, alignColumns, compareCells, getCell, colLabel, rowMatchesQuery } from '../src/lib/table-diff'
import { decodeWorkspace, defaultPreferences, newSession } from '../src/lib/workspace'

describe('binary positional scan', () => {
  it('counts both missing and changed bytes across page boundaries', () => {
    const stats=emptyStats()
    countBytes(stats,new Uint8Array([0,1,2]),new Uint8Array([0,9,2]),0)
    countBytes(stats,new Uint8Array([7]),new Uint8Array([7,8,9]),3)
    expect(stats).toEqual({compared:6,changed:1,leftOnly:0,rightOnly:2,firstDifference:1,lastDifference:5})
  })
})
describe('decoded raster comparison', () => {
  const img=(w:number,h:number,rgba:number[]):Raster=>({width:w,height:h,data:new Uint8ClampedArray(rgba)})
  it('counts alpha, tolerance, and unmatched dimensions without counting empty corners',()=>{
    const left=img(2,1,[10,20,30,255,0,0,0,0]),right=img(1,2,[10,20,30,250,0,0,0,0])
    const result=compareRaster(left,right,0)
    expect([result.common,result.changed,result.leftOnly,result.rightOnly,result.maxDelta]).toEqual([1,1,1,1,5])
    expect(compareRaster(left,right,5).changed).toBe(0)
    expect(result.heat[15]).toBe(0)
  })
  it('recognizes raster signatures, not arbitrary text or SVG',()=>{
    expect(rasterMime(new Uint8Array([137,80,78,71,13,10,26,10]))).toBe('image/png')
    expect(rasterMime(new TextEncoder().encode('<svg/>'))).toBeUndefined()
  })
})
describe('delimited tables and row/column alignment',()=>{
  it('preserves quoted newlines, commas, doubled quotes, empty values and raw numbers',()=>{
    const table=parseDelimited('\uFEFFid,name,note\r\n0001,"a,b","line 1\r\nline ""2"""\r\n2,,900719925474099312345\r\n',',')
    expect(table.rows.length).toBe(3)
    expect(table.rows[1]?.map(c=>c?.value)).toEqual(['0001','a,b','line 1\r\nline "2"'])
    expect(table.rows[2]?.map(c=>c?.value)).toEqual(['2','','900719925474099312345'])
    expect(parseDelimited('a,\n',',').rows[0]?.[1]?.value).toBe('')
    expect(()=>parseDelimited('"unterminated',',')).toThrow('Unclosed')
    expect(()=>parseDelimited('"a"x',',')).toThrow()
    expect(decodeDelimited(new Uint8Array([255,254,97,0]),'auto')).toBe('a')
    expect(()=>decodeDelimited(new Uint8Array([255,254,97,0]),'utf-8')).toThrow()
  })
  it('aligns reordered keys and columns without treating position changes as cell edits',()=>{
    const a=parseDelimited('id,name,n\n1,a,7\n2,b,8\n3,c,9',',')
    const b=parseDelimited('name,id,n\nb,2,10\na,1,7\nd,4,11',',')
    const opts={header:true,columnMode:'header' as const,rowMode:'key' as const,keyColumn:'header:id',ignoreType:false}
    const r=compareTables(a,b,opts)
    expect(r.rows.map(row=>[row.key,row.status])).toEqual([['1','same'],['2','changed'],['3','leftOnly'],['4','rightOnly']])
    expect([r.changed,r.leftOnly,r.rightOnly,r.columnDifferences]).toEqual([1,3,3,0])
    expect(()=>compareTables(a,parseDelimited('id,name,n\n1,a,1\n1,b,2',','),opts)).toThrow('Duplicate key')
    expect(()=>compareTables(a,parseDelimited('id,name,n\n,a,1',','),opts)).toThrow('nonempty')
    expect(()=>alignColumns(parseDelimited('a,a\n1,2',','),b,true,'header')).toThrow('unique')
    expect(compareCells({kind:'number',value:'1'},{kind:'string',value:'1'},false)).toBe('changed')
    expect(compareCells({kind:'number',value:'1'},{kind:'string',value:'1'},true)).toBe('same')
  })
  it('preserves absolute worksheet positions and detects column differences',()=>{
    const a={...parseDelimited('x',','),rowStart:4,colStart:2}
    const b={...parseDelimited('x',','),rowStart:5,colStart:2}
    const r=compareTables(a,b,{header:false,columnMode:'position',rowMode:'position',keyColumn:'',ignoreType:false})
    expect(r.rows.map(row=>[row.left,row.right])).toEqual([[4,null],[null,5]])
    expect(getCell(a,4,2)?.value).toBe('x')
    expect(colLabel(26)).toBe('AA')
  })
})
describe('asset session restoration',()=>{
  it('persists descriptors and view options but not binary data',()=>{
    const s=newSession('binary')
    s.assetSources!.left={path:'/tmp/example.bin',name:'example.bin',size:1024,modified:'1'}
    s.assetSettings!.binaryOffset=512
    const raw=JSON.stringify({version:1,sessions:[s],activeId:s.id,preferences:defaultPreferences,savedSessions:[]})
    const restored=decodeWorkspace(raw)
    expect(restored.sessions[0]?.assetSources?.left?.size).toBe(1024)
    expect(restored.sessions[0]?.assetSettings?.binaryOffset).toBe(512)
    s.assetSettings!.binaryPageSize=0
    expect(()=>decodeWorkspace(JSON.stringify({version:1,sessions:[s],activeId:s.id,preferences:defaultPreferences,savedSessions:[]}))).toThrow()
  })
})

describe('competitor-inspired table rules',()=>{
  const opts={header:true,columnMode:'header' as const,rowMode:'key' as const,keyColumn:'header:tenant',extraKeyColumns:['header:id'],ignoredColumns:['header:stamp'],ignoreType:false}
  it('matches composite keys across reordered rows and columns and counts ignored differences separately',()=>{
    const left=parseDelimited('tenant,id,value,stamp\na,1,old,t1\na,2,keep,t2\nb,1,same,t3',',')
    const right=parseDelimited('id,stamp,value,tenant\n1,t9,same,b\n2,t8,keep,a\n1,t7,new,a',',')
    const r=compareTables(left,right,opts)
    expect(r.rows.map(x=>[x.key,x.status])).toEqual([['a · 1','changed'],['a · 2','same'],['b · 1','same']])
    expect([r.changed,r.ignoredCells,r.changedRows,r.columnDifferences]).toEqual([1,3,1,0])
    expect(rowMatchesQuery(left,right,r.rows[0],r.columns,'NEW')).toBe(true)
    expect(rowMatchesQuery(left,right,r.rows[1],r.columns,'t8')).toBe(true)
    expect(rowMatchesQuery(left,right,r.rows[2],r.columns,'new')).toBe(false)
    expect(()=>compareTables(left,right,{...opts,extraKeyColumns:[]})).toThrow('Duplicate key')
    expect(()=>compareTables(left,right,{...opts,ignoredColumns:['header:id']})).toThrow('cannot be ignored')
    expect(()=>compareTables(left,right,{...opts,ignoredColumns:['header:missing']})).toThrow('both sides')
    expect(()=>compareTables(left,right,{...opts,extraKeyColumns:['header:tenant']})).toThrow('unique')
  })
  it('uses collision-safe tuple keys and does not ignore missing rows or missing columns',()=>{
    const left=parseDelimited('tenant,id,value,stamp\na · b,c,x,old\na,b · c,y,old\nextra,3,z,old',',')
    const right=parseDelimited('tenant,id,value,stamp\na,b · c,y,new\na · b,c,x,new',',')
    const r=compareTables(left,right,opts)
    expect(new Set(r.rows.map(x=>x.id)).size).toBe(3)
    expect(r.rows.map(x=>x.status)).toEqual(['same','same','leftOnly'])
    expect([r.ignoredCells,r.leftOnly,r.leftRows]).toEqual([2,4,1])
    expect(()=>compareTables(left,parseDelimited('tenant,id,value\na,b · c,y',','),opts)).toThrow('both sides')
  })
  it('restores new options without breaking pre-M17 workspace snapshots',()=>{
    const s=newSession('table')
    s.assetSettings!.tableExtraKeys=['header:id']
    s.assetSettings!.tableIgnoredColumns=['header:stamp']
    const snapshot={version:1,sessions:[s],activeId:s.id,preferences:defaultPreferences,savedSessions:[]}
    expect(decodeWorkspace(JSON.stringify(snapshot)).sessions[0].assetSettings?.tableExtraKeys).toEqual(['header:id'])
    expect(decodeWorkspace(JSON.stringify(snapshot)).sessions[0].assetSettings?.tableIgnoredColumns).toEqual(['header:stamp'])
    delete s.assetSettings!.tableExtraKeys
    delete s.assetSettings!.tableIgnoredColumns
    expect(()=>decodeWorkspace(JSON.stringify(snapshot))).not.toThrow()
    s.assetSettings!.tableIgnoredColumns=['header:stamp','header:stamp']
    expect(()=>decodeWorkspace(JSON.stringify(snapshot))).toThrow()
  })
})

describe('exact numeric column tolerance',()=>{
  const opts={header:true,columnMode:'header' as const,rowMode:'key' as const,keyColumn:'header:id',ignoreType:false,tolerances:[{column:'header:n',value:'0.01'}]}
  it('handles exact decimal boundaries and huge integers, preserving missing and nonnumeric differences',()=>{
    const a=parseDelimited('id,n\n1,900719925474099312345.01\n2,-1.01\n3,1\n4,abc\n5,1',',')
    const b=parseDelimited('id,n\n1,900719925474099312345.02\n2,-1.02\n3,1.01001\n4,xyz\n6,1',',')
    const r=compareTables(a,b,opts)
    expect(r.rows.map(row=>row.status)).toEqual(['same','same','changed','changed','leftOnly','rightOnly'])
    expect([r.changed,r.toleratedCells,r.leftOnly,r.rightOnly]).toEqual([2,2,2,2])
    expect(rowMatchesQuery(a,b,r.rows[0],r.columns,'900719925474099312345.02')).toBe(true)
  })
  it('rejects invalid and key-column rules and preserves exact type behavior',()=>{
    const a=parseDelimited('id,n\n1,1',','),b=parseDelimited('id,n\n1,1.00',',')
    expect(compareTables(a,b,{...opts,tolerances:[{column:'header:n',value:'0'}]}).toleratedCells).toBe(1)
    for(const value of ['-1','Infinity','NaN','1e2','1,2',''])expect(()=>compareTables(a,b,{...opts,tolerances:[{column:'header:n',value}]})).toThrow('Invalid numeric tolerance')
    expect(()=>compareTables(a,b,{...opts,tolerances:[{column:'header:id',value:'1'}]})).toThrow()
    expect(()=>compareTables(a,b,{...opts,ignoredColumns:['header:n']})).toThrow()
    const numeric={...a,rows:[a.rows[0],[a.rows[1][0],{kind:'number',value:'1'}]]}
    expect(compareTables(numeric,b,opts).changed).toBe(1)
    expect(compareTables(numeric,b,{...opts,ignoreType:true}).toleratedCells).toBe(1)
  })
  it('roundtrips decimal rules and accepts older sessions',()=>{
    const s=newSession('table'),snapshot={version:1,sessions:[s],activeId:s.id,preferences:defaultPreferences,savedSessions:[]}
    s.assetSettings!.tableTolerances=[{column:'header:n',value:'0.00000000000000000001'}]
    expect(decodeWorkspace(JSON.stringify(snapshot)).sessions[0].assetSettings?.tableTolerances).toEqual(s.assetSettings!.tableTolerances)
    s.assetSettings!.tableTolerances=[{column:'header:n',value:'-1'}]
    expect(()=>decodeWorkspace(JSON.stringify(snapshot))).toThrow()
    delete s.assetSettings!.tableTolerances
    expect(()=>decodeWorkspace(JSON.stringify(snapshot))).not.toThrow()
  })
})
