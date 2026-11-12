import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EDGES, NODES, type NodeKey, type Resolved } from '@/data/dial'

/*
  The platform constellation.
  - 8 capability nodes, connected by the real product edges (drawn as straight lines; BOW and TAPER below restore curves and tapering).
  - The Dial lights the nodes for the current answer and sends comet-like pulses along the flow, in order.
    Changing the answer sends a wave of light through the lit nodes, in flow order.
  - Atmosphere: a faint nebula behind the scene, depth fog, two layers of ambient points (soft dust + a few
    out-of-focus bokeh), and layered parallax. ~420 ambient points; every third is lit, a quiet nod to "a third of US advisors."
*/

const ACCENT = new THREE.Color('#5fd6c8')
const IN_USE = new THREE.Color('#e9edf2')
const DIM = new THREE.Color('#4a515c')
const EDGE_DIM = new THREE.Color('#6b7482')
const FOG = '#0a0b0d'

// A soft round falloff, used for glows, nebula and points so nothing renders as a hard square or flat disc.
function makeGlowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.25, 'rgba(255,255,255,0.45)')
  g.addColorStop(0.6, 'rgba(255,255,255,0.1)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

interface SceneProps {
  resolved: Resolved
  reduced: boolean
  labels: RefObject<(HTMLDivElement | null)[]>
  narrow: boolean
}

// 0 = straight lines (preferred). Raise to ~0.2 for gently bowed edges.
const BOW = 0
// Fade edges out toward both ends. Off to keep the original full-length lines.
const TAPER = false

const HEADS = 6
const TRAIL = 7
const PCOUNT = HEADS * TRAIL

function Scene({ resolved, reduced, labels, narrow }: SceneProps) {
  const group = useRef<THREE.Group>(null)
  const nebula = useRef<THREE.Group>(null)
  const nodeMeshes = useRef<(THREE.Mesh | null)[]>([])
  const glows = useRef<(THREE.Sprite | null)[]>([])
  const pulses = useRef<THREE.InstancedMesh>(null)
  const pulseGlow = useRef<THREE.InstancedMesh>(null)
  const clock = useRef(0)
  const wave = useRef(-10)
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const glowTex = useMemo(() => makeGlowTexture(), [])

  const pos = useMemo(() => Object.fromEntries(NODES.map((n) => [n.key, new THREE.Vector3(...n.pos)])) as Record<NodeKey, THREE.Vector3>, [])

  // One gently bowed curve per node pair, cached so edges and pulses share the same path.
  const curveFor = useMemo(() => {
    const cache = new Map<string, THREE.QuadraticBezierCurve3>()
    return (a: NodeKey, b: NodeKey) => {
      const [lo, hi] = a < b ? [a, b] : [b, a]
      const id = `${lo}|${hi}`
      let c = cache.get(id)
      if (!c) {
        const p0 = pos[lo]
        const p1 = pos[hi]
        const mid = p0.clone().add(p1).multiplyScalar(0.5)
        const dir = p1.clone().sub(p0)
        const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0.35)).normalize()
        const sign = (id.length + id.charCodeAt(0)) % 2 ? 1 : -1
        mid.addScaledVector(side, dir.length() * BOW * sign)
        c = new THREE.QuadraticBezierCurve3(p0, mid, p1)
        cache.set(id, c)
      }
      return { curve: c, reversed: a !== lo }
    }
  }, [pos])

  const edges = useMemo(
    () =>
      EDGES.map(([a, b]) => {
        const { curve } = curveFor(a, b)
        const pts = curve.getPoints(48)
        const geo = new THREE.BufferGeometry().setFromPoints(pts)
        // Taper: brightness fades to nothing at both ends, so lines grow out of the nodes instead of being cut off.
        const colors = new Float32Array(pts.length * 3)
        pts.forEach((_, i) => {
          const f = TAPER ? Math.pow(Math.sin((i / (pts.length - 1)) * Math.PI), 0.7) : 1
          colors.set([f, f, f], i * 3)
        })
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
        const mat = new THREE.LineBasicMaterial({ color: EDGE_DIM.clone(), vertexColors: true, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })
        return { a, b, line: new THREE.Line(geo, mat) }
      }),
    [curveFor],
  )

  // Two ambient layers: fine dust (soft discs) and a few large faint bokeh for depth of field.
  const dust = useMemo(() => {
    const count = 420
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const lit = new THREE.Color('#5fd6c8').multiplyScalar(0.9)
    const off = new THREE.Color('#4a515c')
    for (let i = 0; i < count; i++) {
      const r = 3.6 + Math.random() * 3.6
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

  const bokeh = useMemo(() => {
    const count = 26
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 2.5 + Math.random() * 5
      const th = Math.random() * Math.PI * 2
      const ph = Math.acos(2 * Math.random() - 1)
      positions.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.7, r * Math.sin(ph) * Math.sin(th)], i * 3)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [])

  // Far field: small, dim constellations scattered across the whole hero (including behind the headline),
  // so the main one reads as one of many. Seeded so the layout is stable between renders.
  const farField = useMemo(() => {
    let seed = 7
    const rnd = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    const centers: [number, number, number][] = [[-7.5, 2.6, -4], [-4.2, -2.9, -5], [0.5, 3.4, -6], [-9.5, -0.6, -5.5], [4.8, -3.6, -4.5], [8.6, 3.2, -6]]
    const pts: number[] = []
    const segs: number[] = []
    centers.forEach(([cx, cy, cz]) => {
      const n = 5 + Math.floor(rnd() * 3)
      const local: THREE.Vector3[] = []
      for (let i = 0; i < n; i++) local.push(new THREE.Vector3(cx + (rnd() - 0.5) * 2.6, cy + (rnd() - 0.5) * 1.8, cz + (rnd() - 0.5) * 1.2))
      local.sort((a, b) => a.x - b.x)
      local.forEach((v) => pts.push(v.x, v.y, v.z))
      for (let i = 0; i < n - 1; i++) segs.push(local[i].x, local[i].y, local[i].z, local[i + 1].x, local[i + 1].y, local[i + 1].z)
      // one cross-link so it isn't just a chain
      if (n > 4) segs.push(local[0].x, local[0].y, local[0].z, local[n - 2].x, local[n - 2].y, local[n - 2].z)
    })
    // plus a wide scatter of fine stars across the field
    for (let i = 0; i < 260; i++) pts.push((rnd() - 0.5) * 24, (rnd() - 0.5) * 11, -2 - rnd() * 7)
    const pg = new THREE.BufferGeometry()
    pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3))
    const lg = new THREE.BufferGeometry()
    lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(segs), 3))
    return { pg, lg }
  }, [])
  const far = useRef<THREE.Group>(null)
  const farPoints = useRef<THREE.PointsMaterial>(null)

  // A new Dial answer sends a wave of light through the lit nodes, in flow order.
  const flowKey = resolved.flow.join('>')
  useEffect(() => {
    wave.current = clock.current
  }, [flowKey])

  const viewport = useThree((s) => s.viewport)
  const centerX = narrow ? 0 : viewport.width * 0.21

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05)
    clock.current += reduced ? 0 : d
    const t = clock.current
    const g = group.current
    if (!g) return

    // Gentle sway plus pointer parallax. The nebula sits behind and moves the other way, which sells the depth.
    // Kept small and bounded (no continuous spin) so labels float a little but never swing into each other.
    const targetY = Math.sin(t * 0.18) * 0.07 + state.pointer.x * 0.07
    const targetX = -0.12 + Math.sin(t * 0.14 + 1) * 0.03 + state.pointer.y * -0.04
    g.rotation.y += (targetY - g.rotation.y) * 0.05
    g.rotation.x += (targetX - g.rotation.x) * 0.05
    const nb = nebula.current
    if (nb) {
      nb.position.x += (centerX - state.pointer.x * 0.5 - nb.position.x) * 0.04
      nb.position.y += (0.35 - state.pointer.y * 0.3 - nb.position.y) * 0.04
    }

    const f = far.current
    if (f) {
      f.position.x += (-state.pointer.x * 0.35 + Math.sin(t * 0.05) * 0.25 - f.position.x) * 0.03
      f.position.y += (-state.pointer.y * 0.2 - f.position.y) * 0.03
    }
    if (farPoints.current) farPoints.current.opacity = 0.55 + Math.sin(t * 0.7) * 0.15

    const active = resolved.active
    const inUse = resolved.inUse
    const k = 1 - Math.pow(0.001, d) // frame-rate independent ease
    const sinceWave = t - wave.current

    NODES.forEach((n, i) => {
      const on = active.includes(n.key)
      const used = inUse.includes(n.key)
      const order = resolved.flow.indexOf(n.key)
      // Flash passes through the flow in order, ~0.22s per hop.
      const flash = !reduced && on && order >= 0 ? Math.max(0, 1 - Math.abs(sinceWave - order * 0.22) / 0.4) : 0
      const m = nodeMeshes.current[i]
      const h = glows.current[i]
      if (m) {
        const s = (on ? 1.55 + Math.sin(t * 2 + i) * 0.08 : used ? 1.2 : 0.85) + flash * 0.5
        m.scale.setScalar(m.scale.x + (s - m.scale.x) * k)
        ;(m.material as THREE.MeshBasicMaterial).color.lerp(on ? ACCENT : used ? IN_USE : DIM, k)
      }
      if (h) {
        const mat = h.material as THREE.SpriteMaterial
        mat.opacity += ((on ? 0.3 : used ? 0.12 : 0.04) + flash * 0.2 - mat.opacity) * k
        mat.color.lerp(on ? ACCENT : used ? IN_USE : DIM, k)
        const size = (on ? 0.95 : used ? 0.65 : 0.45) * (1 + Math.sin(t * 1.6 + i) * 0.06) + flash * 0.4
        h.scale.setScalar(h.scale.x + (size - h.scale.x) * k)
      }
    })

    edges.forEach((e) => {
      const on = active.includes(e.a) && active.includes(e.b)
      const mat = e.line.material as THREE.LineBasicMaterial
      mat.opacity += ((on ? 0.95 : 0.22) - mat.opacity) * k
      mat.color.lerp(on ? ACCENT : EDGE_DIM, k)
    })

    // Comets travel the flow path in order along the same curves: e.g. plan -> trade -> report -> CRM.
    const p = pulses.current
    const pg = pulseGlow.current
    if (p && pg) {
      const legs = resolved.flow.slice(1).map((key, i) => curveFor(resolved.flow[i], key))
      const lens = legs.map((l) => l.curve.getLength())
      const total = lens.reduce((a, b) => a + b, 0) || 1
      for (let i = 0; i < PCOUNT; i++) {
        const head = Math.floor(i / TRAIL)
        const tail = i % TRAIL
        const phase = (((head / HEADS + t * 0.07 - tail * 0.011) % 1) + 1) % 1
        let u = phase * total
        let si = 0
        while (si < lens.length - 1 && u > lens[si]) {
          u -= lens[si]
          si++
        }
        const leg = legs[si]
        if (leg) {
          const f = lens[si] ? Math.min(u / lens[si], 1) : 0
          leg.curve.getPointAt(leg.reversed ? 1 - f : f, tmp)
        }
        const fade = Math.pow(1 - tail / TRAIL, 1.4)
        dummy.position.copy(tmp)
        dummy.scale.setScalar(Math.max(0.05, fade * (reduced ? 0.8 : 1.15)))
        dummy.updateMatrix()
        p.setMatrixAt(i, dummy.matrix)
        dummy.scale.setScalar(Math.max(0.05, fade * 3.4))
        dummy.updateMatrix()
        pg.setMatrixAt(i, dummy.matrix)
      }
      p.instanceMatrix.needsUpdate = true
      pg.instanceMatrix.needsUpdate = true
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
        const off = on ? 26 : 14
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

  const scale = narrow ? 0.72 : Math.min(0.82, viewport.width / 12)

  return (
    <>
      <fog attach="fog" args={[FOG, 6.5, 15]} />
      {/* Nebula: huge, very faint colour fields behind everything. */}
      <group ref={nebula} position={[centerX, 0.35, -4]}>
        <sprite scale={[16, 12, 1]} position={[0.5, 0.2, 0]}>
          <spriteMaterial map={glowTex} color="#1fa89b" transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
        </sprite>
        <sprite scale={[12, 10, 1]} position={[-3, -1.5, -0.5]}>
          <spriteMaterial map={glowTex} color="#4a5bd6" transparent opacity={0.11} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
        </sprite>
        <sprite scale={[9, 7, 1]} position={[3.5, 2, -0.8]}>
          <spriteMaterial map={glowTex} color="#5fd6c8" transparent opacity={0.08} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
        </sprite>
      </group>

      <group ref={far}>
        <points geometry={farField.pg}>
          <pointsMaterial ref={farPoints} size={0.07} map={glowTex} color="#9fb4c4" transparent opacity={0.55} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
        </points>
        <lineSegments geometry={farField.lg}>
          <lineBasicMaterial color="#6f8aa0" transparent opacity={0.14} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
        </lineSegments>
      </group>

      <group ref={group} position={[centerX, 0.35, 0]} scale={scale}>
        <points geometry={dust}>
          <pointsMaterial size={0.09} map={glowTex} vertexColors transparent opacity={0.9} sizeAttenuation depthWrite={false} alphaTest={0.01} />
        </points>
        <points geometry={bokeh}>
          <pointsMaterial size={0.55} map={glowTex} color="#5fd6c8" transparent opacity={0.07} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
        </points>
        {edges.map((e, i) => (
          <primitive key={i} object={e.line} />
        ))}
        {NODES.map((n, i) => (
          <group key={n.key} position={n.pos}>
            <sprite ref={(el) => { glows.current[i] = el }} scale={[0.7, 0.7, 1]}>
              <spriteMaterial map={glowTex} color={DIM} transparent opacity={0.1} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
            </sprite>
            <mesh ref={(el) => { nodeMeshes.current[i] = el }}>
              <sphereGeometry args={[0.075, 24, 24]} />
              <meshBasicMaterial color={DIM} />
            </mesh>
          </group>
        ))}
        <instancedMesh ref={pulseGlow} args={[undefined, undefined, PCOUNT]} frustumCulled={false}>
          <sphereGeometry args={[0.028, 10, 10]} />
          <meshBasicMaterial color={ACCENT} transparent opacity={0.1} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
        </instancedMesh>
        <instancedMesh ref={pulses} args={[undefined, undefined, PCOUNT]} frustumCulled={false}>
          <sphereGeometry args={[0.028, 10, 10]} />
          <meshBasicMaterial color="#c9fff7" transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
        </instancedMesh>
      </group>
    </>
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
