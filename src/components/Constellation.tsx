import { useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EDGES, NODES, type NodeKey, type Resolved } from '@/data/dial'

/*
  The platform constellation.
  - 8 capability nodes, connected by the real product edges.
  - The Dial lights the nodes for the current answer and sends data particles along the flow, in order.
  - ~420 ambient points; every third one is lit, a quiet nod to "a third of US advisors."
*/

const ACCENT = new THREE.Color('#5fd6c8')
const IN_USE = new THREE.Color('#e9edf2')
const DIM = new THREE.Color('#4a515c')
const EDGE_DIM = new THREE.Color('#5b6370')

interface SceneProps {
  resolved: Resolved
  reduced: boolean
  labels: RefObject<(HTMLDivElement | null)[]>
  narrow: boolean
}

function Scene({ resolved, reduced, labels, narrow }: SceneProps) {
  const group = useRef<THREE.Group>(null)
  const nodeMeshes = useRef<(THREE.Mesh | null)[]>([])
  const haloMeshes = useRef<(THREE.Mesh | null)[]>([])
  const particles = useRef<THREE.InstancedMesh>(null)
  const clock = useRef(0)
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const pos = useMemo(() => Object.fromEntries(NODES.map((n) => [n.key, new THREE.Vector3(...n.pos)])) as Record<NodeKey, THREE.Vector3>, [])

  const edges = useMemo(
    () =>
      EDGES.map(([a, b]) => {
        const geo = new THREE.BufferGeometry().setFromPoints([pos[a], pos[b]])
        const mat = new THREE.LineBasicMaterial({ color: EDGE_DIM.clone(), transparent: true, opacity: 0.16 })
        return { a, b, line: new THREE.Line(geo, mat) }
      }),
    [pos],
  )

  const ambient = useMemo(() => {
    const count = 420
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const lit = new THREE.Color('#5fd6c8').multiplyScalar(0.9)
    const off = new THREE.Color('#3a4049')
    for (let i = 0; i < count; i++) {
      // shell between r=3.6 and r=7, flattened a little so it reads as a field, not a ball
      const r = 3.6 + Math.random() * 3.4
      const th = Math.random() * Math.PI * 2
      const ph = Math.acos(2 * Math.random() - 1)
      positions.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.65, r * Math.sin(ph) * Math.sin(th)], i * 3)
      ;(i % 3 === 0 ? lit : off).toArray(colors, i * 3)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geo
  }, [])

  const PCOUNT = 42
  const viewport = useThree((s) => s.viewport)

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05)
    clock.current += reduced ? 0 : d
    const t = clock.current
    const g = group.current
    if (!g) return

    // Slow drift plus a little pointer parallax.
    const targetY = t * 0.06 + state.pointer.x * 0.25
    const targetX = -0.12 + state.pointer.y * -0.12
    g.rotation.y += (targetY - g.rotation.y) * 0.05
    g.rotation.x += (targetX - g.rotation.x) * 0.05

    const active = resolved.active
    const inUse = resolved.inUse
    const k = 1 - Math.pow(0.001, d) // frame-rate independent ease

    NODES.forEach((n, i) => {
      const on = active.includes(n.key)
      const used = inUse.includes(n.key)
      const m = nodeMeshes.current[i]
      const h = haloMeshes.current[i]
      if (m) {
        const s = on ? 1.55 + Math.sin(t * 2 + i) * 0.08 : used ? 1.2 : 0.85
        m.scale.setScalar(m.scale.x + (s - m.scale.x) * k)
        ;(m.material as THREE.MeshBasicMaterial).color.lerp(on ? ACCENT : used ? IN_USE : DIM, k)
      }
      if (h) {
        const mat = h.material as THREE.MeshBasicMaterial
        mat.opacity += ((on ? 0.22 : used ? 0.08 : 0) - mat.opacity) * k
        h.scale.setScalar(1 + Math.sin(t * 1.6 + i) * 0.12)
      }
    })

    edges.forEach((e) => {
      const on = active.includes(e.a) && active.includes(e.b)
      const mat = e.line.material as THREE.LineBasicMaterial
      mat.opacity += ((on ? 0.7 : 0.13) - mat.opacity) * k
      mat.color.lerp(on ? ACCENT : EDGE_DIM, k)
    })

    // Particles travel the flow path in order: e.g. plan -> trade -> report -> CRM.
    const p = particles.current
    if (p) {
      const pts = resolved.flow.map((key) => pos[key])
      const segs = pts.slice(1).map((v, i) => v.distanceTo(pts[i]))
      const total = segs.reduce((a, b) => a + b, 0)
      for (let i = 0; i < PCOUNT; i++) {
        let u = ((i / PCOUNT + t * 0.07) % 1) * total
        let si = 0
        while (si < segs.length - 1 && u > segs[si]) {
          u -= segs[si]
          si++
        }
        const f = segs[si] ? Math.min(u / segs[si], 1) : 0
        tmp.copy(pts[si]).lerp(pts[si + 1] ?? pts[si], f)
        dummy.position.copy(tmp)
        const pulse = reduced ? 0 : 0.6 + 0.4 * Math.sin((i / PCOUNT) * Math.PI * 2 * 3)
        dummy.scale.setScalar(pulse)
        dummy.updateMatrix()
        p.setMatrixAt(i, dummy.matrix)
      }
      p.instanceMatrix.needsUpdate = true
    }

    // Project node positions to screen for the DOM labels.
    const els = labels.current
    if (els) {
      const { width, height } = state.size
      NODES.forEach((n, i) => {
        const el = els[i]
        const m = nodeMeshes.current[i]
        if (!el || !m) return
        m.getWorldPosition(tmp)
        const depth = tmp.z
        tmp.project(state.camera)
        const x = (tmp.x * 0.5 + 0.5) * width
        const y = (-tmp.y * 0.5 + 0.5) * height
        const on = active.includes(n.key)
        const used = inUse.includes(n.key)
        // Offset clears the halo so labels stay readable.
        const off = on ? 34 : 16
        const flip = x > width - 280 // near the right edge: put the label on the node's left
        el.style.transform = flip
          ? `translate3d(${x}px, ${y}px, 0) translate(calc(-100% - ${off}px), -50%)`
          : `translate3d(${x}px, ${y}px, 0) translate(${off}px, -50%)`
        el.style.textAlign = flip ? 'right' : 'left'
        const show = narrow ? on : true
        el.style.opacity = String(show ? (on ? 1 : used ? 0.75 : 0.32) * (depth < -1.5 ? 0.6 : 1) : 0)
        el.dataset.on = on ? '1' : '0'
      })
    }
  })

  return (
    // Sit right of the headline, scaled to the viewport so outer nodes never clip.
    <group ref={group} position={narrow ? [0, 0.4, 0] : [viewport.width * 0.21, 0.35, 0]} scale={narrow ? 0.72 : Math.min(0.82, viewport.width / 12)}>
      <points geometry={ambient}>
        <pointsMaterial size={0.035} vertexColors transparent opacity={0.85} sizeAttenuation depthWrite={false} />
      </points>
      {edges.map((e, i) => (
        <primitive key={i} object={e.line} />
      ))}
      {NODES.map((n, i) => (
        <group key={n.key} position={n.pos}>
          <mesh ref={(el) => { nodeMeshes.current[i] = el }}>
            <sphereGeometry args={[0.075, 24, 24]} />
            <meshBasicMaterial color={DIM} />
          </mesh>
          <mesh ref={(el) => { haloMeshes.current[i] = el }}>
            <sphereGeometry args={[0.32, 24, 24]} />
            <meshBasicMaterial color={ACCENT} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={particles} args={[undefined, undefined, PCOUNT]} frustumCulled={false}>
        <sphereGeometry args={[0.028, 10, 10]} />
        <meshBasicMaterial color={ACCENT} transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} />
      </instancedMesh>
    </group>
  )
}

export function Constellation({ resolved, reduced }: { resolved: Resolved; reduced: boolean }) {
  const labels = useRef<(HTMLDivElement | null)[]>([])
  const narrow = typeof window !== 'undefined' && window.innerWidth < 1024

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0, 8.5], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        eventSource={typeof document !== 'undefined' ? document.body : undefined}
        eventPrefix="client"
      >
        <Scene resolved={resolved} reduced={reduced} labels={labels} narrow={narrow} />
      </Canvas>
      <div className="absolute inset-0 overflow-hidden">
        {NODES.map((n, i) => (
          <div
            key={n.key}
            ref={(el) => { labels.current[i] = el }}
            className="group absolute top-0 left-0 whitespace-nowrap transition-opacity duration-500 will-change-transform data-[on=1]:text-foreground"
            style={{ opacity: 0 }}
          >
            <span className="block text-[13px] font-medium text-foreground/90">{n.title}</span>
            <span className="block font-mono text-[10px] tracking-wide text-muted-foreground uppercase">{n.product}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
