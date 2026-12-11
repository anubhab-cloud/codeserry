import { useState } from 'react'
import type { WorldProgress } from './advancementClient'

const rewards: Record<string, string> = {
  mentor: 'Concept Mentor', verified: 'Independent Thinker', arena: 'Arena Challenger',
}

export function KnowledgeGraph({ world }: { world: WorldProgress }) {
  const [selected, setSelected] = useState<string>()
  const node = world.graph.find(({ id }) => id === selected) ?? world.graph[0]
  return <section aria-label="Knowledge graph">
    <h3>Knowledge Tree</h3>
    <ul className="knowledge-nodes">{world.graph.map((item) => <li key={item.id}>
      <button type="button" aria-pressed={item.id === node?.id} onClick={() => setSelected(item.id)}>
        {item.name} · {item.state}
      </button>
    </li>)}</ul>
    {node && <p>{node.dependsOn.length ? `Requires: ${node.dependsOn.map((id) => world.graph.find((parent) => parent.id === id)?.name ?? id).join(', ')}`
      : 'This topic has no prerequisites.'}</p>}
    <p>{world.recommendation}</p>
    {world.verified && <p role="status">Verified for this assessment. The Knowledge Core is active.</p>}
    <p>Learning and arena XP: {world.xp}</p>
    {world.awards.length > 0 && <ul>{world.awards.map(({ id, xp }) => <li key={id}>{rewards[id] ?? id} · {xp} XP</li>)}</ul>}
  </section>
}
