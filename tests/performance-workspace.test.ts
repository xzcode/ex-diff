import {describe,expect,it,vi} from 'vitest'
import {createLatestSnapshotWriter,createLatestTaskRunner} from '../src/lib/latest-work'
import {countTextLines,nearestDifference} from '../src/lib/text-review-performance'
import type {RawLineChange} from '../src/lib/compare-ui-merge'

function gate(){
  let release!:()=>void
  const promise=new Promise<void>(resolve=>{release=resolve})
  return {promise,release}
}
describe('bounded workspace persistence',()=>{
  it('writes only the latest pending state without serializing superseded snapshots',async()=>{
    const first=gate(),written:string[]=[]
    let current='first'
    const read=vi.fn(()=>current)
    const report=vi.fn()
    const writer=createLatestSnapshotWriter(read,async data=>{
      written.push(data)
      if(written.length===1)await first.promise
    },report)
    const initial=writer.request()
    current='second'
    const pending=writer.request()
    for(let i=0;i<1000;i++){
      current='edit-'+i
      expect(writer.request()).toBe(pending)
    }
    expect(written).toEqual(['first'])
    expect(read).toHaveBeenCalledTimes(1)
    first.release()
    expect(await initial).toBe(true)
    expect(await pending).toBe(true)
    expect(written).toEqual(['first','edit-999'])
    expect(read).toHaveBeenCalledTimes(2)
    expect(report.mock.calls).toEqual([[null],[null]])
  })
  it('reports an in-flight failure, lets pending writes retry, and catches serialization failure',async()=>{
    const first=gate(),failure=new Error('disk full'),report=vi.fn()
    let current='old',count=0
    const writer=createLatestSnapshotWriter(()=>current,async()=>{
      if(++count===1){await first.promise;throw failure}
    },report)
    const old=writer.request()
    current='new'
    const newest=writer.request()
    first.release()
    expect(await old).toBe(false)
    expect(await newest).toBe(true)
    expect(report.mock.calls).toEqual([[failure],[null]])
    const serialization=new Error('cannot serialize')
    const broken=createLatestSnapshotWriter(()=>{throw serialization},async()=>{},report)
    expect(await broken.request()).toBe(false)
    expect(report).toHaveBeenLastCalledWith(serialization)
  })
})
describe('latest comparison runner',()=>{
  it('never overlaps comparisons and drops superseded pending requests',async()=>{
    const first=gate(),runs:number[]=[]
    let running=0,maxRunning=0
    const runner=createLatestTaskRunner()
    const task=(id:number)=>async()=>{
      running++;maxRunning=Math.max(maxRunning,running);runs.push(id)
      if(id===0)await first.promise
      running--
    }
    runner.submit(task(0))
    for(let i=1;i<=100;i++)runner.submit(task(i))
    expect(runs).toEqual([0])
    first.release()
    await vi.waitFor(()=>expect(runs).toEqual([0,100]))
    expect(maxRunning).toBe(1)
  })
  it('clears queued work when a document changes or closes',async()=>{
    const first=gate(),runs:number[]=[]
    const runner=createLatestTaskRunner()
    runner.submit(async()=>{runs.push(1);await first.promise})
    runner.submit(async()=>{runs.push(2)})
    runner.clear()
    runner.submit(async()=>{runs.push(3)})
    first.release()
    await vi.waitFor(()=>expect(runs).toEqual([1,3]))
  })
})
describe('large text review primitives',()=>{
  it('counts empty documents, mixed newline styles and large files exactly',()=>{
    const samples=['','a','\n','\r','\r\n','a\r\nb\rc\n','汉字\n🙂\r\nend',('a\r\nb\nc\r').repeat(100_000)]
    for(const text of samples)expect(countTextLines(text)).toBe(text.split(/\r\n|\r|\n/).length)
  })
  it('matches the former cursor search with insertion anchors and repeated starts',()=>{
    const changes:RawLineChange[]=Array.from({length:150_000},(_,i)=>({
      originalStartLineNumber:Math.floor(i/2)*3,originalEndLineNumber:0,
      modifiedStartLineNumber:i*2,modifiedEndLineNumber:i*2+1
    }))
    for(const side of ['left','right'] as const){
      const starts=changes.map(c=>side==='left'?c.originalStartLineNumber:c.modifiedStartLineNumber)
      for(const line of [0,1,2,3,4,2222,2223,224996,299998,400000]){
        let expected=starts.findIndex(start=>start>=line)
        if(expected<0)expected=starts.length-1
        if(expected>0&&starts[expected]!>line)expected--
        expect(nearestDifference(changes,side,line)).toBe(expected)
      }
    }
    expect(nearestDifference([],'left',1)).toBe(-1)
  })
})
