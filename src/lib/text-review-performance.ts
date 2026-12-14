import type { Side } from '../contracts'
import type { RawLineChange } from './compare-ui-merge'

// Same newline semantics as split, including a trailing empty line.
export function countTextLines(text:string):number{
  let count=1
  for(let i=0;i<text.length;i++){
    const ch=text.charCodeAt(i)
    if(ch===13){
      count++
      if(text.charCodeAt(i+1)===10)i++
    }else if(ch===10)count++
  }
  return count
}

// Monaco hunks are ordered on both sides. Preserve the previous lower-bound
// behavior for repeated start lines and insertion/deletion anchors.
export function nearestDifference(changes:readonly RawLineChange[],side:Side,line:number):number{
  if(!changes.length)return -1
  let low=0,high=changes.length
  const start=(i:number)=>side==='left'?changes[i]!.originalStartLineNumber:changes[i]!.modifiedStartLineNumber
  while(low<high){
    const middle=low+Math.floor((high-low)/2)
    if(start(middle)<line)low=middle+1
    else high=middle
  }
  if(low===changes.length)return low-1
  return low>0&&start(low)>line?low-1:low
}
