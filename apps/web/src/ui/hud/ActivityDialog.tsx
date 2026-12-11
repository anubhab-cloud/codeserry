import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { StationId } from '../../world/interactions/districtScenes'

const LearningActivity = lazy(() => import('../../features/learning/LearningActivity'))
const ReverseClassroom = lazy(() => import('../../features/learning/ReverseClassroom'))
const ArenaActivity = lazy(() => import('../../features/learning/ArenaActivity'))

const profiles = {
  guide: ['Hikari', 'Cross the Torii to reach Knowledge Plaza. From there, the bridges lead to the temple and workshop. The dojo and arena are on the south bank.'],
  teacher: ['Sensei', 'Welcome to the Knowledge Temple. Our first lesson is Python array indexing.'],
  lab: ['Kaito', 'Trace the loop boundary and find why it tries to read past the end.'],
  student: ['Sora', 'Help me understand why my loop raises an IndexError.'],
  host: ['Ren', 'Choose a timed coding or debugging challenge and see how your submission ranks.'],
} as const

export function ActivityDialog({ station, onClose }: { station: StationId; onClose: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  const [step, setStep] = useState(0)
  const [speaker, greeting] = profiles[station]
  useEffect(() => { modal.current?.showModal() }, [])

  const learning = station === 'teacher' || station === 'lab'
  return <dialog ref={modal} aria-labelledby="activity-speaker"
    className={station !== 'guide' && step > 0 ? 'activity-dialog learning-dialog' : 'activity-dialog'}
    onCancel={(event) => { event.preventDefault(); onClose() }}>
    <h2 id="activity-speaker">{speaker}</h2>
    <p>{greeting}</p>
    {step === 0 && <button type="button" onClick={() => setStep(1)}>Continue</button>}
    {step > 0 && station === 'guide' && <p>Journey of Knowledge tracks your visits and conversations. Use the district selector whenever you prefer direct navigation.</p>}
    {step > 0 && learning && <Suspense fallback={<p role="status">Loading Python lesson…</p>}>
      <LearningActivity mode={station} />
    </Suspense>}
    {step > 0 && station === 'student' && <Suspense fallback={<p role="status">Loading reverse classroom…</p>}>
      <ReverseClassroom />
    </Suspense>}
    {step > 0 && station === 'host' && <Suspense fallback={<p role="status">Loading arena…</p>}>
      <ArenaActivity />
    </Suspense>}
    <button type="button" onClick={onClose}>{step === 0 ? 'Skip and return' : 'Return to world'}</button>
  </dialog>
}
