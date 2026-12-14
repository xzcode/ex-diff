import {describe,expect,it} from 'vitest'
import {defaultDifferenceShortcuts,changeDifferenceShortcut,matchDifferenceShortcut,validDifferenceShortcuts,validTextView,defaultTextView,resolveTextView} from '../src/lib/review-preferences'
import {decodeWorkspace,defaultPreferences,newSession,isDirty} from '../src/lib/workspace'

const keyEvent=(key:string,shiftKey=false,patch:Partial<KeyboardEvent>={})=>({key,shiftKey,altKey:false,ctrlKey:false,metaKey:false,isComposing:false,...patch})

describe('difference navigation shortcuts',()=>{
  it('preserves the existing next/previous defaults and accepts only unique supported keys',()=>{
    expect(matchDifferenceShortcut(defaultDifferenceShortcuts,keyEvent('F7'))).toBe('next')
    expect(matchDifferenceShortcut(defaultDifferenceShortcuts,keyEvent('F7',true))).toBe('previous')
    expect(changeDifferenceShortcut(defaultDifferenceShortcuts,'first','F7')).toBeNull()
    const changed=changeDifferenceShortcut(defaultDifferenceShortcuts,'next','F9')!
    expect(changed.next).toBe('F9')
    expect(defaultDifferenceShortcuts.next).toBe('F7')
    expect(matchDifferenceShortcut(changed,keyEvent('F7'))).toBeUndefined()
    expect(matchDifferenceShortcut(changed,keyEvent('F9'))).toBe('next')
    expect(matchDifferenceShortcut(changed,keyEvent('F9',false,{ctrlKey:true}))).toBeUndefined()
    expect(matchDifferenceShortcut(changed,keyEvent('F9',false,{isComposing:true}))).toBeUndefined()
    expect(validDifferenceShortcuts({...changed,last:'F9'})).toBe(false)
    expect(validDifferenceShortcuts({...changed,last:'F12'})).toBe(false)
    expect(validDifferenceShortcuts({...changed,last:null})).toBe(false)
  })
  it('supports disabling a shortcut and configuring boundary navigation independently',()=>{
    const changed=changeDifferenceShortcut(defaultDifferenceShortcuts,'next','')!
    const configured=changeDifferenceShortcut(changed,'last','F7')!
    expect(matchDifferenceShortcut(configured,keyEvent('F7'))).toBe('last')
    expect(configured.next).toBe('')
    expect(validDifferenceShortcuts(configured)).toBe(true)
  })
})
describe('workspace view compatibility',()=>{
  it('uses original defaults for older sessions and retains independent views in active and named sessions',()=>{
    const a=newSession(),b=newSession()
    a.textView={layout:'inline',collapsed:true,syntax:'json',wordWrap:true,contextLines:6}
    const preferences={...defaultPreferences,differenceShortcuts:{...defaultDifferenceShortcuts,next:'F9' as const}}
    const w={version:1,sessions:[a,b],activeId:a.id,preferences,savedSessions:[{id:'named',name:'saved',savedAt:'2026-12-14T00:00:00Z',session:a}]}
    const restored=decodeWorkspace(JSON.stringify(w))
    expect(restored.preferences.differenceShortcuts?.next).toBe('F9')
    expect(restored.sessions[0].textView).toEqual(a.textView)
    expect(restored.savedSessions[0].session.textView).toEqual(a.textView)
    expect(resolveTextView(restored.sessions[1].textView)).toEqual(defaultTextView)
    expect(isDirty(restored.sessions[0])).toBe(false)
    delete a.textView
    expect(()=>decodeWorkspace(JSON.stringify({...w,preferences:defaultPreferences}))).not.toThrow()
  })
  it('rejects malformed persisted values without discarding otherwise valid documents',()=>{
    expect(validTextView({...defaultTextView,contextLines:21})).toBe(false)
    expect(validTextView({...defaultTextView,contextLines:1.5})).toBe(false)
    expect(validTextView({...defaultTextView,syntax:'unknown'})).toBe(false)
    expect(validTextView({...defaultTextView,wordWrap:null})).toBe(false)
    const s=newSession()
    const snapshot={version:1,sessions:[s],activeId:s.id,preferences:defaultPreferences,savedSessions:[]}
    expect(()=>decodeWorkspace(JSON.stringify({...snapshot,preferences:{...defaultPreferences,differenceShortcuts:{...defaultDifferenceShortcuts,first:'F7'}}}))).toThrow('Invalid workspace preferences')
  })
})
