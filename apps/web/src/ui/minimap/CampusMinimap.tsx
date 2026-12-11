import { campus } from '../../world/config/campus'
import type { Point3 } from '../../world/config/types'
import type { CameraTarget } from '../../world/interactions/cameraTargets'
import { useCampusStore } from '../../state/useCampusStore'

const options: readonly { id: CameraTarget; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'spawn', label: 'South spawn' },
  ...campus.districts.map(({ id, name }) => ({ id, label: name })),
]

function mapPosition([x, , z]: Point3) {
  const { width, depth } = campus.dimensions
  return { left: `${50 + (100 * x) / width}%`, top: `${50 + (100 * z) / depth}%` }
}

export function CampusMinimap() {
  const target = useCampusStore((state) => state.cameraTarget)
  const setTarget = useCampusStore((state) => state.setCameraTarget)

  return (
    <aside className="campus-minimap" aria-label="Campus map">
      <div className="minimap-plan" aria-hidden="true">
        <span className="minimap-north">N</span>
        <i className="map-point map-plaza" data-selected={target === 'overview'} style={mapPosition(campus.pathNodes.plaza)} />
        <i className="map-point map-spawn" data-selected={target === 'spawn'} style={mapPosition(campus.spawn.position)} />
        {campus.districts.map((district) => (
          <i
            key={district.id}
            className="map-point"
            data-selected={target === district.id}
            style={{ ...mapPosition(district.position), backgroundColor: district.accent }}
          />
        ))}
      </div>
      <label className="field camera-field">
        <span>Camera target</span>
        <select value={target} onChange={(event) => {
          const option = options.find(({ id }) => id === event.currentTarget.value)
          if (option) setTarget(option.id)
        }}>
          {options.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
    </aside>
  )
}
