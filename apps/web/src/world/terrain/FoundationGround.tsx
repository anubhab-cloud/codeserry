import { campus } from '../config/campus'

export function FoundationGround() {
  const { width, depth } = campus.dimensions
  return (
    <>
      <mesh position-y={campus.groundY} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#aab9a5" roughness={1} />
      </mesh>
      <gridHelper
        args={[width, campus.gridDivisions, '#59766d', '#738b80']}
        position-y={campus.groundY + 0.02}
        scale-z={depth / width}
      />
    </>
  )
}
