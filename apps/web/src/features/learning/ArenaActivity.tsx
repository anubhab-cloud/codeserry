import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { RenderBoundary } from '../../app/RenderBoundary'
import { advancement, refreshAcademicWorld } from './advancementClient'
import type { Problem } from './advancementClient'
import { readSessionDraft, saveSessionDraft } from './sessionDraft'

const Monaco = lazy(() => import('./MonacoPython'))
interface Entry { id: string; challenge: string; deadline: number; score: number | null; submitted: number | null; total: number }
interface Arena { now: number; challenges: Problem[]; entries: Entry[] }
interface Rank { rank: number; name: string; score: number; duration: number }
interface Output { status: string; stdout: string; stderr: string }

export default function ArenaActivity() {
  const [arena, setArena] = useState<Arena>()
  const [choice, setChoice] = useState('arena-coding')
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [leaders, setLeaders] = useState<Rank[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [output, setOutput] = useState<Output>()
  const [plain, setPlain] = useState(() => matchMedia('(pointer: coarse), (max-width: 650px)').matches)
  const [seconds, setSeconds] = useState(0)
  const [retry, setRetry] = useState(0)
  const [clockOffset, setClockOffset] = useState(0)
  const lock = useRef(false)
  const task = arena?.challenges.find(({ variant }) => variant === choice)
  const entry = arena?.entries.find(({ challenge }) => challenge === choice)
  const source = drafts[choice] ?? task?.starter ?? ''

  useEffect(() => {
    void advancement<Arena>('arena').then((data) => {
      setClockOffset(data.now - Date.now() / 1000)
      setArena(data)
      setDrafts(Object.fromEntries(data.entries.map((row) => [
        row.challenge, readSessionDraft(`arena.${row.id}`, data.challenges.find((task) => task.variant === row.challenge)?.starter),
      ])))
    }).catch(() => setError('The Arena service is unavailable.'))
  }, [retry])
  useEffect(() => {
    if (!entry || entry.submitted !== null) return
    const timer = setInterval(() => setSeconds(Math.max(0, Math.ceil(entry.deadline - (Date.now() / 1000 + clockOffset)))), 250)
    return () => clearInterval(timer)
  }, [entry, clockOffset])
  useEffect(() => {
    let active = true
    void advancement<Rank[]>(`arena/${choice}/leaderboard`).then((rows) => { if (active) setLeaders(rows) })
      .catch(() => { if (active) setError('The scoreboard is unavailable.') })
    return () => { active = false }
  }, [choice, retry])

  function edit(code: string) {
    setDrafts((current) => ({ ...current, [choice]: code }))
    if (entry) saveSessionDraft(`arena.${entry.id}`, code)
  }
  function replace(row: Entry) {
    setSeconds(Math.max(0, Math.ceil(row.deadline - (Date.now() / 1000 + clockOffset))))
    setArena((value) => value && ({ ...value, entries: [...value.entries.filter(({ id }) => id !== row.id), row] }))
  }

  async function handle(action: 'register' | 'run' | 'submit') {
    if (lock.current) return
    lock.current = true; setBusy(true); setError('')
    try {
      if (action === 'register') replace(await advancement<Entry>(`arena/${choice}/register`, {}))
      else if (entry && action === 'run') setOutput(await advancement<Output>(`arena-entry/${entry.id}/run`, { source }))
      else if (entry) {
        replace(await advancement<Entry>(`arena-entry/${entry.id}/submit`, { source }))
        setLeaders(await advancement<Rank[]>(`arena/${choice}/leaderboard`))
        await refreshAcademicWorld()
      }
    } catch (error) { setError(error instanceof Error ? error.message : 'The Arena request failed.') }
    finally { lock.current = false; setBusy(false) }
  }

  if (!task) return error
    ? <><p role="alert">{error}</p><button type="button" onClick={() => { setError(''); setRetry((n) => n + 1) }}>Retry Arena</button></>
    : <p role="status">Loading Arena challenges…</p>

  const textarea = <label>Arena Python source<textarea rows={7} value={source} maxLength={4096} onChange={(e) => edit(e.target.value)} /></label>
  return <div className="learning-layout">
    <section>
      <h3>Battle Arena</h3>
      <label>Challenge <select value={choice} disabled={busy} onChange={(e) => {
        setChoice(e.target.value); setSeconds(0); setOutput(undefined); setError(''); setLeaders([])
      }}>{arena?.challenges.map((item) => <option key={item.variant} value={item.variant}>{item.title}</option>)}</select></label>
      <p>{task.description}</p>
      <p>Example: [{task.example.join(', ')}] → [{task.expected.join(', ')}]</p>
      <p>One submission per challenge, within 15 minutes of registering. Scores use passed tests, then less elapsed time. Rankings use generated aliases.</p>
      <p>Use the list lesson’s Python subset. Outside help is against the rules and is not monitored.</p>
    </section>
    <section>
      {error && <p role="alert">{error}</p>}
      {!entry ? <button type="button" disabled={busy} onClick={() => void handle('register')}>Register</button> :
        entry.submitted !== null ? <p role="status">Submitted · {entry.score}/{entry.total} tests passed</p> : <>
          <p>Server time remaining: {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</p>
          <label><input type="checkbox" checked={plain} onChange={(e) => setPlain(e.target.checked)} /> Use plain text editor</label>
          {plain ? textarea : <RenderBoundary fallback={textarea}><Suspense fallback={<p>Loading editor…</p>}>
            <Monaco key={choice} value={source} onChange={edit} fontSize={15} />
          </Suspense></RenderBoundary>}
          <button type="button" disabled={busy || seconds === 0 || source.length > 4096} onClick={() => void handle('run')}>Run public example</button>
          <button type="button" disabled={busy || seconds === 0 || source.length > 4096} onClick={() => void handle('submit')}>Submit challenge</button>
          {output && <section aria-label="Arena execution result"><p role="status">{output.status}</p>
            <pre>{output.stdout || '(no output)'}</pre>{output.stderr && <p>{output.stderr}</p>}</section>}
        </>}
    </section>
    <section><h3>Leaderboard</h3>
      {leaders.length === 0 ? <p>No scored submissions yet.</p> : <ol>
        {leaders.map((row) => <li key={row.name}>{row.name} · {row.score} tests · {row.duration}s</li>)}
      </ol>}
    </section>
  </div>
}
