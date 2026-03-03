import { Canvas, useFrame } from "@react-three/fiber"
import { DepthOfField, EffectComposer } from "@react-three/postprocessing"
import { useMemo, useRef } from "react"
import * as THREE from "three"

type BlobSpec = {
  position: [number, number, number]
  color: string
  scale: number
  speed: number
  phase: number
}

function Blobs() {
  const group = useRef<THREE.Group | null>(null)

  const blobs = useMemo<BlobSpec[]>(() => {
    const palette = ["#ffd1c1", "#c7d2fe", "#bbf7d0", "#fde68a", "#e9d5ff"]
    const out: BlobSpec[] = []
    for (let i = 0; i < 12; i++) {
      out.push({
        position: [(Math.random() - 0.5) * 7.2, (Math.random() - 0.5) * 4.8, -2 - Math.random() * 7],
        color: palette[i % palette.length],
        scale: 0.9 + Math.random() * 1.6,
        speed: 0.12 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
      })
    }
    return out
  }, [])

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    const g = group.current
    if (!g) return
    g.rotation.y = Math.sin(t * 0.06) * 0.12
    g.rotation.x = Math.cos(t * 0.05) * 0.06
    for (let i = 0; i < g.children.length; i++) {
      const child = g.children[i] as THREE.Mesh
      const b = blobs[i]
      child.position.y = b.position[1] + Math.sin(t * b.speed + b.phase) * 0.55
      child.position.x = b.position[0] + Math.cos(t * b.speed * 0.9 + b.phase) * 0.35
      child.rotation.z = Math.sin(t * b.speed) * 0.22
    }
  })

  return (
    <group ref={group}>
      {blobs.map((b, i) => (
        <mesh key={i} position={b.position} scale={b.scale}>
          <sphereGeometry args={[1, 64, 64]} />
          <meshPhysicalMaterial
            color={b.color}
            roughness={0.6}
            metalness={0}
            transmission={0.55}
            thickness={1.2}
            ior={1.4}
            clearcoat={0.18}
            clearcoatRoughness={0.85}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}
    </group>
  )
}

export function ZenCanvas() {
  return (
    <Canvas
      dpr={[1, 1.3]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 7], fov: 55, near: 0.1, far: 40 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={["transparent"]} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 6]} intensity={1.1} color={"#ffffff"} />
      <directionalLight position={[-4, -2, 4]} intensity={0.55} color={"#c7d2fe"} />
      <fog attach="fog" args={["#f0f4f8", 7, 18]} />
      <Blobs />
      <EffectComposer multisampling={0}>
        <DepthOfField focusDistance={0.02} focalLength={0.03} bokehScale={4.6} height={420} />
      </EffectComposer>
    </Canvas>
  )
}

