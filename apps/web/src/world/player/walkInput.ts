const keys: Record<string, readonly [number, number]> = {
  w: [0, -1], ArrowUp: [0, -1], s: [0, 1], ArrowDown: [0, 1],
  a: [-1, 0], ArrowLeft: [-1, 0], d: [1, 0], ArrowRight: [1, 0],
}

const held = new Set<string>()
let touch: readonly [number, number] = [0, 0]

export function setTouchInput(x: number, z: number) { touch = [x, z] }

export function clearWalkInput() { held.clear(); setTouchInput(0, 0) }

export function bindWalkInput() {
  const key = (event: KeyboardEvent) => event.key.length === 1 ? event.key.toLowerCase() : event.key
  function down(event: KeyboardEvent) {
    const target = event.target
    if (target instanceof HTMLElement && target.closest('input, select, textarea, button, [contenteditable], dialog')) return
    if (event.metaKey || event.ctrlKey || event.altKey || !keys[key(event)]) return
    event.preventDefault()
    held.add(key(event))
  }
  function up(event: KeyboardEvent) { held.delete(key(event)) }
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)
  window.addEventListener('blur', clearWalkInput)
  document.addEventListener('visibilitychange', clearWalkInput)
  return () => {
    window.removeEventListener('keydown', down)
    window.removeEventListener('keyup', up)
    window.removeEventListener('blur', clearWalkInput)
    document.removeEventListener('visibilitychange', clearWalkInput)
    clearWalkInput()
  }
}

export function walkDirection(): readonly [number, number] {
  let [x, z] = touch
  for (const key of held) {
    const direction = keys[key]!
    x += direction[0]
    z += direction[1]
  }
  const length = Math.max(1, Math.hypot(x, z))
  return [x / length, z / length]
}
