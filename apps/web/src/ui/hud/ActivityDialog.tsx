import { useEffect, useRef, useState } from 'react'
import type { StationId } from '../../world/interactions/districtScenes'

const profiles = {
  guide: ['Hikari', 'Cross the Torii to reach Knowledge Plaza. From there, the bridges lead to the temple and workshop. The dojo and arena are on the south bank.'],
  teacher: ['Sensei', 'Welcome to the Knowledge Temple. Our first lesson is Python array indexing.'],
  lab: ['Kaito', 'Inspect a loop that skips the first element. The lab is ready for your notes.'],
  student: ['Sora', 'Scripted example: I thought the first item in a Python list was at index 1. Why does my loop skip it?'],
  host: ['Ren', 'You can review the rules and challenge formats here.'],
} as const

export function ActivityDialog({ station, onClose }: { station: StationId; onClose: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  const [step, setStep] = useState(0)
  const [userChoice, setUserChoice] = useState('')
  const [speaker, greeting] = profiles[station]
  useEffect(() => { modal.current?.showModal() }, [])

  return <dialog ref={modal} className="activity-dialog" onCancel={(event) => { event.preventDefault(); onClose() }}>
    <h2>{speaker}</h2>
    <p>{greeting}</p>
    {step === 0 && <button type="button" onClick={() => setStep(1)}>Continue</button>}
    {step > 0 && station === 'guide' && <p>Journey of Knowledge tracks your visits and conversations. Use the district selector whenever you prefer direct navigation.</p>}
    {step > 0 && station === 'teacher' && <>
      <h3>Python · Zero-based indexing</h3><p>Indexes start at 0. In <code>[8, 13, 21]</code>, index 0 gives 8.</p>
      <label>Which index gives 13? <select value={userChoice} onChange={(event) => setUserChoice(event.target.value)}>
        <option value="">Choose</option><option>0</option><option>1</option><option>2</option>
      </select></label>
      {userChoice && <p role="status">{userChoice === '1' ? '13 is at index 1.' : 'Count from the first item as index 0.'}</p>}
      <p>Planned subjects include Data Structures and Algorithms, Object-Oriented Programming, Databases, and AI Engineering.</p>
    </>}
    {step > 0 && station === 'lab' && <>
      <h3>Debug the array loop</h3><p>Change the loop so it visits every element.</p>
      <label>Python draft<textarea rows={5} defaultValue={'for i in range(1, len(items)):\n    print(items[i])'} /></label>
      <p>Code execution, tests, Monaco, and hints are pending.</p><button type="button" disabled>Run code</button>
    </>}
    {step > 0 && station === 'student' && <>
      <h3>Reverse classroom · Scripted demo</h3><pre>{'for i in range(1, len(items)):\n    print(items[i])'}</pre>
      <label>Explain the root cause<textarea rows={3} /></label><label>Propose a correction<textarea rows={3} /></label>
      <button type="button" onClick={() => setStep(2)}>Show scripted follow-up</button>
      {step > 1 && <p>What should happen when the list contains exactly one item? Independent assessment is pending.</p>}
    </>}
    {step > 0 && station === 'host' && <>
      <h3>Practice challenge · Preview</h3><p>Choose a format to review. Live timing, submissions and rankings are pending.</p>
      <label>Challenge <select><option>Coding challenge</option><option>Debugging duel</option></select></label>
      <label>Difficulty <select><option>Introductory</option><option>Intermediate</option></select></label>
      <p>Rules preview: solve independently and start from the given code.</p>
    </>}
    <button type="button" onClick={onClose}>{step === 0 ? 'Skip and return' : 'Return to world'}</button>
  </dialog>
}
