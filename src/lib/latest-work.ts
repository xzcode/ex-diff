/**
 * Keep at most one running save and one pending save. Pending callers share
 * the next write; serialize the current state only when that write starts.
 */
export function createLatestSnapshotWriter(read:()=>string,write:(data:string)=>Promise<void>,report:(error:unknown|null)=>void){
  type Batch={promise:Promise<boolean>;finish:(ok:boolean)=>void}
  let pending:Batch|undefined
  let running=false
  async function drain(){
    running=true
    try{
      while(pending){
        const batch=pending
        pending=undefined
        try{
          await write(read())
          report(null)
          batch.finish(true)
        }catch(error){
          report(error)
          batch.finish(false)
        }
      }
    }finally{running=false}
  }
  function request():Promise<boolean>{
    if(pending)return pending.promise
    let finish!:(ok:boolean)=>void
    const promise=new Promise<boolean>(resolve=>{finish=resolve})
    pending={promise,finish}
    if(!running)void drain()
    return promise
  }
  return {request}
}

/** One running comparison plus the latest pending comparison.
 * Callers catch errors and guard results with their own revision counter.
 * Clearing queued work does not abort an IPC call already in flight.
 */
export function createLatestTaskRunner(){
  let running=false
  let pending:(()=>Promise<void>)|undefined
  async function drain(){
    running=true
    try{
      while(pending){
        const task=pending
        pending=undefined
        await task()
      }
    }finally{running=false}
  }
  return {
    submit(task:()=>Promise<void>){
      pending=task
      if(!running)void drain()
    },
    clear(){pending=undefined},
  }
}
