import type { DifferenceAction, DifferenceKey, DifferenceShortcuts, TextViewOptions } from '../contracts'

export const differenceActions = ['first','previous','next','last'] as const
export const differenceKeys = ['', 'F7','Shift+F7','F8','Shift+F8','F9','Shift+F9'] as const
export const differenceLabels:Record<DifferenceAction,string>={first:'First difference',previous:'Previous difference',next:'Next difference',last:'Last difference'}
export const defaultDifferenceShortcuts:DifferenceShortcuts={first:'',previous:'Shift+F7',next:'F7',last:''}
export function validDifferenceShortcuts(value:unknown):value is DifferenceShortcuts{
  if(!value||typeof value!=='object'||Array.isArray(value))return false
  const v=value as DifferenceShortcuts
  if(!differenceActions.every(action=>differenceKeys.includes(v[action])))return false
  const assigned=differenceActions.map(action=>v[action]).filter(Boolean)
  return new Set(assigned).size===assigned.length
}
export function changeDifferenceShortcut(current:DifferenceShortcuts,action:DifferenceAction,key:DifferenceKey):DifferenceShortcuts|null{
  const updated={...current,[action]:key}
  return validDifferenceShortcuts(updated)?updated:null
}
export function matchDifferenceShortcut(shortcuts:DifferenceShortcuts,event:Pick<KeyboardEvent,'key'|'shiftKey'|'altKey'|'ctrlKey'|'metaKey'|'isComposing'>):DifferenceAction|undefined{
  if(event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return
  const key=(event.shiftKey?'Shift+':'')+event.key
  if(!key||!differenceKeys.includes(key as DifferenceKey))return
  return differenceActions.find(action=>shortcuts[action]===key)
}
export const navigationTitle=(label:string,key:DifferenceKey)=>key?label+' ('+key+')':label

export const codeLanguages = [
  ['auto', 'Auto'], ['plaintext', 'Text'], ['json', 'JSON'], ['yaml', 'YAML'], ['xml', 'XML'],
  ['typescript', 'TypeScript'], ['javascript', 'JavaScript'], ['java', 'Java'], ['rust', 'Rust'],
  ['python', 'Python'], ['go', 'Go'], ['cpp', 'C++'], ['csharp', 'C#'], ['sql', 'SQL'],
  ['html', 'HTML'], ['css', 'CSS'], ['markdown', 'Markdown'], ['shell', 'Shell'], ['ini', 'INI'],
] as const

export const defaultTextView:TextViewOptions={layout:'split',collapsed:false,syntax:'auto',contextLines:3}
export function validTextView(value:unknown):value is TextViewOptions{
  if(!value||typeof value!=='object'||Array.isArray(value))return false
  const v=value as TextViewOptions
  return ['split','inline'].includes(v.layout)&&typeof v.collapsed==='boolean'&&
    codeLanguages.some(([id])=>id===v.syntax)&&
    (v.wordWrap===undefined||typeof v.wordWrap==='boolean')&&
    Number.isInteger(v.contextLines)&&v.contextLines>=0&&v.contextLines<=20
}
export function resolveTextView(value:TextViewOptions|undefined):TextViewOptions{
  return value?{...value}:{...defaultTextView}
}
