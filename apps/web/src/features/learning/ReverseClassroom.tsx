import { useEffect, useRef, useState } from 'react'
import { advancement, refreshAcademicWorld, useAcademicWorld } from './advancementClient'
import type { MasteryResult, Problem, Session } from './advancementClient'
import { KnowledgeGraph } from './KnowledgeGraph'
import { readSessionDraft, saveSessionDraft } from './sessionDraft'

const names = { confused: 'Confused', clarification: 'Requesting clarification', followup: 'Curious', ready: 'Ready for assessment' }

export default function ReverseClassroom() {
  const [session, setSession] = useState<Session>()
  const [problem, setProblem] = useState<Problem>()
  const [result, setResult] = useState<MasteryResult>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [explanation, setExplanation] = useState('')
  const [correction, setCorrection] = useState('')
  const [empty, setEmpty] = useState('')
  const [source, setSource] = useState('')
  const [boundary, setBoundary] = useState('')
  const [reason, setReason] = useState('')
  const [retry, setRetry] = useState(0)
  const lock = useRef(false)
  const world = useAcademicWorld((state) => state.value)

  useEffect(() => {
    let active = true
    void Promise.all([advancement<Session>('teach', {}), refreshAcademicWorld()])
      .then(([next]) => {
        if (!active) return
        setSession(next)
        setExplanation(readSessionDraft(`explanation.${next.id}`, next.history.at(-1)?.explanation))
        setCorrection(readSessionDraft(`correction.${next.id}`))
      })
      .catch(() => { if (active) setError('The Dojo could not open. Check that the learning service is running.') })
    return () => { active = false }
  }, [retry])

  async function perform(action: () => Promise<void>) {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    setError('')
    try { await action() }
    catch (error) { setError(error instanceof Error ? error.message : 'The request could not be completed.') }
    finally { lock.current = false; setBusy(false) }
  }

  if (!session) return <div>
    {error ? <><p role="alert">{error}</p><button type="button" onClick={() => { setError(''); setRetry((n) => n + 1) }}>Retry Dojo</button></>
      : <p role="status">Opening the reverse classroom…</p>}
  </div>

  return <div className="learning-layout">
    <section><h3>Mentor Dojo</h3>
      <p>Sora · {names[session.state]}</p>
      <p>{session.scenario.objective}</p>
      {!problem && <><blockquote>{session.scenario.misconception}</blockquote><pre>{session.scenario.code}</pre></>}
    </section>
    <section>
      {error && <p role="alert">{error}</p>}
      {busy && <p role="status">Checking evidence…</p>}
      {problem ? <form onSubmit={(event) => {
        event.preventDefault()
        void perform(async () => {
          setResult(await advancement<MasteryResult>(`assessment/${problem.id}`, { source, boundary: Number(boundary), reason }))
          await refreshAcademicWorld()
        })
      }}>
        <h3>{problem.title}</h3>
        <p>{problem.description}</p>
        <p>Example: [{problem.example.join(', ')}] → [{problem.expected.join(', ')}]</p>
        <p>Independent assessment. The teaching and hint controls are unavailable here.</p>
        {result ? <>
          <p role="status">{result.feedback}</p>
          <p>Code tests: {result.codePassed ? 'passed' : 'review needed'} · Boundary check: {result.boundaryPassed ? 'passed' : 'review needed'}</p>
          {!result.verified && <button type="button" onClick={() => { setProblem(undefined); setResult(undefined) }}>Return to preparation</button>}
        </> : <>
          <label>Independent Python source<textarea rows={5} value={source} maxLength={4096} required onChange={(e) => {
            setSource(e.target.value); saveSessionDraft(`assessment.${problem.id}`, e.target.value)
          }} /></label>
          <label>First invalid non-negative index for the example <input type="number" min={0} max={100} required value={boundary} onChange={(e) => setBoundary(e.target.value)} /></label>
          <label>Explain the boundary<textarea rows={2} value={reason} required minLength={5} maxLength={640} onChange={(e) => setReason(e.target.value)} /></label>
          <button disabled={busy}>Submit independent assessment</button>
        </>}
      </form> : session.state === 'ready' ? <>
        <h3>Teaching complete</h3>
        <p>{world?.progress.lessonComplete ? 'You can take a fresh problem to verify your understanding.' : 'Pass the Temple checks and Workshop practice to unlock the assessment.'}</p>
        {!world?.verified && <button type="button" disabled={busy || !world?.progress.lessonComplete} onClick={() => void perform(async () => {
          const next = await advancement<Problem>('assessment', {})
          setProblem(next); setSource(readSessionDraft(`assessment.${next.id}`, next.starter)); setBoundary(''); setReason('')
        })}>Start independent assessment</button>}
      </> : session.state === 'followup' ? <form onSubmit={(event) => {
        event.preventDefault()
        void perform(async () => {
          setSession(await advancement<Session>(`teach/${session.id}/followup`, { count: Number(empty), revision: session.revision }))
          await refreshAcademicWorld()
        })
      }}>
        <h3>Sora’s follow-up</h3><p>{session.feedback?.question}</p>
        <label>Number of output lines<input type="number" min={0} max={100} required value={empty} onChange={(e) => setEmpty(e.target.value)} /></label>
        <button disabled={busy}>Answer follow-up</button>
      </form> : <form onSubmit={(event) => {
        event.preventDefault()
        void perform(async () => {
          setEmpty('')
          setSession(await advancement<Session>(`teach/${session.id}`, { explanation, source: correction, revision: session.revision }))
        })
      }}>
        <h3>Teach Sora</h3>
        {session.feedback && <p>{session.feedback.question} <small>({session.feedback.mode})</small></p>}
        <label>Explain the root cause<textarea rows={4} minLength={8} maxLength={1600} value={explanation} required onChange={(e) => {
          setExplanation(e.target.value); saveSessionDraft(`explanation.${session.id}`, e.target.value)
        }} /></label>
        <label>Propose a correction<textarea rows={4} maxLength={4096} value={correction} required onChange={(e) => {
          setCorrection(e.target.value); saveSessionDraft(`correction.${session.id}`, e.target.value)
        }} /></label>
        <button disabled={busy}>Send explanation</button>
        <details><summary>Clarify the task</summary>Explain the relationship between length and index positions. Include a Python correction that prints each item once.</details>
      </form>}
      {!problem && session.history.length > 0 && <details><summary>Teaching history</summary>
        <ol>{session.history.map((entry, i) => <li key={i}><p>{entry.explanation}</p><p>Sora: {entry.question}</p>
          {entry.answer !== undefined && <p>Your answer: {entry.answer}</p>}</li>)}</ol>
      </details>}
    </section>
    {problem && !result ? <section><h3>Assessment rules</h3><p>Submit a portable solution and your own boundary explanation.</p></section> : <section>
      {session.feedback && <><h3>Provisional explanation evidence</h3>
        <ul>{session.feedback.criteria.map(({ id, label, met }) => <li key={id}>{label} · {met ? 'evidence found' : 'review needed'}</li>)}</ul>
        {session.feedback.contradiction && <p>The explanation appears to conflict with the index boundary.</p>}
      </>}
      {world && <KnowledgeGraph world={world} />}
    </section>}
  </div>
}
