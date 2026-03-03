import { Canvas, useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import * as THREE from "three"

function Shards() {
  const mesh = useRef<THREE.InstancedMesh | null>(null)

  const { count, basePositions, baseRotations, speeds, scales } = useMemo(() => {
    const count = 220
    const basePositions = new Float32Array(count * 3)
    const baseRotations = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    const scales = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const r = 2.8 + Math.random() * 5.8
      const t = Math.random() * Math.PI * 2
      const y = (Math.random() - 0.5) * 4.4
      basePositions[i * 3 + 0] = Math.cos(t) * r
      basePositions[i * 3 + 1] = y
      basePositions[i * 3 + 2] = Math.sin(t) * r

      baseRotations[i * 3 + 0] = Math.random() * Math.PI
      baseRotations[i * 3 + 1] = Math.random() * Math.PI
      baseRotations[i * 3 + 2] = Math.random() * Math.PI

      speeds[i] = 0.25 + Math.random() * 0.85
      scales[i] = 0.06 + Math.random() * 0.22
    }

    return { count, basePositions, baseRotations, speeds, scales }
  }, [])

  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    const m = mesh.current
    if (!m) return
    for (let i = 0; i < count; i++) {
      const px = basePositions[i * 3 + 0]
      const py = basePositions[i * 3 + 1]
      const pz = basePositions[i * 3 + 2]
      const s = speeds[i]
      const sc = scales[i]

      dummy.position.set(px, py + Math.sin(t * s + px * 0.8) * 0.25, pz)
      dummy.rotation.set(
        baseRotations[i * 3 + 0] + t * 0.22 * s,
        baseRotations[i * 3 + 1] + t * 0.18 * s,
        baseRotations[i * 3 + 2] + t * 0.2 * s,
      )
      dummy.scale.setScalar(sc)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <tetrahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color={"#0b1111"}
        roughness={0.35}
        metalness={0.92}
        emissive={new THREE.Color("#00e5c0")}
        emissiveIntensity={0.55}
      />
    </instancedMesh>
  )
}

export function DefaultCanvas() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 8], fov: 52, near: 0.1, far: 40 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={["transparent"]} />
      <fog attach="fog" args={["#020404", 6, 18]} />
      <ambientLight intensity={0.35} />
      <pointLight position={[2.6, 2.3, 4]} intensity={2.2} color={"#00e5c0"} />
      <pointLight position={[-3.8, -2.4, 6]} intensity={1.25} color={"#00b9ff"} />
      <Shards />
    </Canvas>
  )
}

