import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

const { damp, clamp, degToRad } = THREE.MathUtils

/* ── MacBook Air M2 in Midnight, built from primitives ──────────
   Real size 30.41 × 21.5 × 1.13 cm; one unit here is 0.854 cm. */
const W = 35.6
const D = 25.17
const BASE_T = 0.86
const TOP = 1.2 // y of the deck
const MIDNIGHT = '#333d4d'
const TILT = -0.349
const HINGE_Z = -12.9
const SCREEN_W = 34.4
const SCREEN_H = 22.24

type Key = { x: number; z: number; w: number; d: number; label: string }
const KEYS_W = 32.2
const ROW = 2.21
const KEY_Z = -10.05
const GAP = 0.27
function keyLayout(): Key[] {
  const rows: [string, number][][] = [
    [['esc', 1.5], ...Array.from({ length: 12 }, (_, i) => [`F${i + 1}`, 1] as [string, number]), ['touchid', 1]],
    [...'`1234567890-='].map((c) => [c, 1] as [string, number]).concat([['delete', 1.5]]),
    [['tab', 1.5], ...[...'QWERTYUIOP[]\\'].map((c) => [c, 1] as [string, number])],
    [['caps', 1.75], ...[..."ASDFGHJKL;'"].map((c) => [c, 1] as [string, number]), ['return', 1.75]],
    [['shift', 2.25], ...[...'ZXCVBNM,./'].map((c) => [c, 1] as [string, number]), ['shift', 2.25]],
    [['fn', 1], ['⌃', 1], ['⌥', 1], ['⌘', 1.25], ['', 5], ['⌘', 1.25], ['⌥', 1], ['◀', 1], ['▲▼', 1], ['▶', 1]],
  ]
  const d = ROW - GAP
  const half = (d - 0.1) / 2
  const keys: Key[] = []
  rows.forEach((row, r) => {
    const units = row.reduce((s, k) => s + k[1], 0)
    const z = KEY_Z + r * ROW
    const up = z - (d - half) / 2, down = z + (d - half) / 2
    let left = -KEYS_W / 2
    for (const [label, u] of row) {
      const cell = (u / units) * KEYS_W
      const x = left + cell / 2, w = cell - GAP
      // the arrow keys are half height, in an inverted T
      if (label === '▲▼') keys.push({ x, z: up, w, d: half, label: '▲' }, { x, z: down, w, d: half, label: '▼' })
      else if (label === '◀' || label === '▶') keys.push({ x, z: down, w, d: half, label })
      else keys.push({ x, z, w, d, label })
      left += cell
    }
  })
  return keys
}

function Keyboard() {
  const keys = useMemo(keyLayout, [])
  const wellD = ROW * 6 + 0.12
  const wellZ = KEY_Z + ROW * 2.5
  const legends = useMemo(() => {
    const px = 56
    const c = document.createElement('canvas')
    c.width = Math.round(KEYS_W * px)
    c.height = Math.round(wellD * px)
    const g = c.getContext('2d')!
    g.fillStyle = g.strokeStyle = '#d9d9e0'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (const k of keys) {
      const x = (k.x + KEYS_W / 2) * px, y = (k.z - wellZ + wellD / 2) * px
      if (k.label === 'touchid') {
        g.lineWidth = 2
        g.globalAlpha = 0.4
        g.beginPath()
        g.arc(x, y, 38, 0, Math.PI * 2)
        g.stroke()
        g.globalAlpha = 1
        continue
      }
      g.font = `500 ${'▲▼◀▶'.includes(k.label) ? 20 : k.label.length > 1 ? 25 : 42}px Inter, system-ui, sans-serif`
      g.fillText(k.label, x, y)
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [keys, wellD, wellZ])
  return (
    <group>
      <mesh position={[0, TOP + 0.005, wellZ]} rotation-x={-Math.PI / 2}>
        <shapeGeometry args={[slab(KEYS_W + 0.1, wellD, 0.35)]} />
        <meshStandardMaterial color="#07080b" roughness={0.9} />
      </mesh>
      {keys.map((k, i) => (
        <RoundedBox key={i} args={[k.w, 0.18, k.d]} radius={0.08} smoothness={2} position={[k.x, TOP + 0.08, k.z]}>
          <meshStandardMaterial color="#14151a" roughness={0.6} />
        </RoundedBox>
      ))}
      <mesh position={[0, TOP + 0.178, wellZ]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[KEYS_W, wellD]} />
        <meshBasicMaterial map={legends} transparent depthWrite={false} opacity={0.85} />
      </mesh>
    </group>
  )
}

const slab = (w: number, h: number, r: number) => {
  const s = new THREE.Shape()
  const x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r).quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h).quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y)
  return s
}
function Slab({ w, h, t, r, bevel = 0.12, children }: { w: number; h: number; t: number; r: number; bevel?: number; children: ReactNode }) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(slab(w - bevel * 2, h - bevel * 2, r), {
      depth: t - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 14,
    })
    g.center()
    return g
  }, [w, h, t, r, bevel])
  return <mesh geometry={geo}>{children}</mesh>
}
/** An opening on the side of the base: `len` along the edge, `h` tall. */
function Port({ side, z, len, h }: { side: 1 | -1; z: number; len: number; h: number }) {
  return (
    <mesh position={[side * (W / 2 + 0.006), TOP - BASE_T / 2, z]} rotation-y={(side * Math.PI) / 2}>
      <shapeGeometry args={[slab(len, h, h / 2 - 0.01)]} />
      <meshBasicMaterial color="#050608" />
    </mesh>
  )
}

function Laptop({ screen, screenRef }: { screen: ReactNode; screenRef: RefObject<THREE.Group | null> }) {
  const alu = <meshStandardMaterial color={MIDNIGHT} metalness={0.6} roughness={0.4} />
  return (
    <group>
      {/* base */}
      <group position={[0, TOP - BASE_T / 2, HINGE_Z + D / 2 + 0.3]} rotation-x={-Math.PI / 2}>
        <Slab w={W} h={D} t={BASE_T} r={1.4} bevel={0.14}>{alu}</Slab>
      </group>
      <Keyboard />
      {/* left: MagSafe and two USB-C ports; right: headphone jack */}
      <Port side={-1} z={-9.6} len={1.9} h={0.34} />
      <Port side={-1} z={-7.1} len={1.06} h={0.34} />
      <Port side={-1} z={-5.2} len={1.06} h={0.34} />
      <Port side={1} z={-9.6} len={0.42} h={0.42} />
      {/* trackpad: a dark hairline with a slightly smoother plate on top */}
      <mesh position={[0, TOP + 0.003, 7.45]} rotation-x={-Math.PI / 2}>
        <shapeGeometry args={[slab(15.1, 9.2, 0.55)]} />
        <meshBasicMaterial color="#0d1016" />
      </mesh>
      <mesh position={[0, TOP + 0.008, 7.45]} rotation-x={-Math.PI / 2}>
        <shapeGeometry args={[slab(14.98, 9.08, 0.5)]} />
        <meshStandardMaterial color="#36404f" metalness={0.55} roughness={0.36} />
      </mesh>
      {/* finger scoop in the front edge */}
      <mesh position={[0, TOP + 0.006, HINGE_Z + D + 0.02]} rotation-x={-Math.PI / 2}>
        <shapeGeometry args={[slab(5, 0.36, 0.17)]} />
        <meshStandardMaterial color="#141a24" metalness={0.6} roughness={0.5} />
      </mesh>
      {/* hinge */}
      <mesh position={[0, 1.02, HINGE_Z + 0.05]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.4, 0.4, 30, 20]} />
        <meshStandardMaterial color="#0c0f15" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* lid */}
      <group ref={screenRef} position={[0, 12.05, -16.95]} rotation-x={TILT}>
        <group position={[0, 0, -0.34]}>
          <Slab w={W} h={23.6} t={0.44} r={1.2} bevel={0.1}>{alu}</Slab>
        </group>
        <mesh position={[0, 0, -0.1]}>
          <shapeGeometry args={[slab(W - 0.16, 23.44, 1.15)]} />
          <meshBasicMaterial color="#050506" toneMapped={false} />
        </mesh>
        <Html transform className="screen-html" scale={1.03} position={[0, 0.12, 0]} zIndexRange={[10, 0]}>
          {screen}
        </Html>
      </group>
    </group>
  )
}

/* ── iPhone 15 Pro Max, on narrow screens ───────────────────────
   Real size 159.9 × 76.7 × 8.25 mm; one unit here is 4 mm. */
const PW = 19.18
const PH = 39.98
const PT = 2.06
const PSCREEN_W = 17.8
const PSCREEN_H = 38.6
const PHONE_Y = 10
export const titanium = {
  natural: { frame: '#b8aea0', back: '#a0988b' },
  blue: { frame: '#566784', back: '#3c4a63' },
  white: { frame: '#efece6', back: '#f2f0eb' },
  black: { frame: '#615f5c', back: '#2b2b2c' },
}
export type Titanium = keyof typeof titanium

function Phone({ screen, screenRef, color }: { screen: ReactNode; screenRef: RefObject<THREE.Group | null>; color: Titanium }) {
  const { frame, back } = titanium[color]
  const metal = <meshStandardMaterial color={frame} metalness={0.35} roughness={0.42} />
  const Button = ({ side, y, len }: { side: 1 | -1; y: number; len: number }) => (
    <RoundedBox args={[0.3, len, 0.72]} radius={0.12} smoothness={3} position={[side * (PW / 2 + 0.02), y, 0]}>{metal}</RoundedBox>
  )
  const Lens = ({ x, y }: { x: number; y: number }) => (
    <group position={[x, y, -0.3]} rotation-x={Math.PI / 2}>
      <mesh><cylinderGeometry args={[1.92, 1.92, 0.5, 40]} />{metal}</mesh>
      <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[1.66, 1.66, 0.5, 40]} /><meshStandardMaterial color="#08090c" roughness={0.12} metalness={0.4} /></mesh>
      <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.72, 0.72, 0.5, 32]} /><meshStandardMaterial color="#1b2238" roughness={0.05} metalness={0.7} /></mesh>
    </group>
  )
  return (
    <group ref={screenRef} position={[0, PHONE_Y, 0]}>
      <Slab w={PW} h={PH} t={PT} r={2.7} bevel={0.34}>{metal}</Slab>
      {/* antenna lines */}
      {[-1, 1].map((x) => [-1, 1].map((y) => (
        <mesh key={`${x}${y}`} position={[x * (PW / 2), y * 15.2, 0]}><boxGeometry args={[0.02, 0.3, PT - 0.7]} /><meshStandardMaterial color={back} roughness={0.7} /></mesh>
      )))}
      {/* Action button and volume on the left, side button on the right */}
      <Button side={-1} y={11.6} len={1.9} /><Button side={-1} y={8} len={3.1} /><Button side={-1} y={4.2} len={3.1} /><Button side={1} y={6.8} len={5} />
      {/* front glass */}
      <mesh position={[0, 0, PT / 2 + 0.03]}><shapeGeometry args={[slab(PW - 0.5, PH - 0.5, 2.85), 24]} /><meshBasicMaterial color="#050506" toneMapped={false} /></mesh>
      <Html transform className="screen-html" scale={PSCREEN_W / 10.75} position={[0, 0, PT / 2 + 0.05]} zIndexRange={[10, 0]}>{screen}</Html>
      {/* matte back glass and the cameras */}
      <mesh position={[0, 0, -PT / 2 - 0.03]} rotation-y={Math.PI}><shapeGeometry args={[slab(PW - 0.5, PH - 0.5, 2.85), 24]} /><meshStandardMaterial color={back} roughness={0.55} metalness={0.25} /></mesh>
      <group position={[3.85, 14.2, -PT / 2 - 0.2]}>
        <Slab w={10} h={10} t={0.5} r={2.4} bevel={0.16}><meshStandardMaterial color={back} roughness={0.3} metalness={0.35} /></Slab>
        <Lens x={2.35} y={2.35} /><Lens x={2.35} y={-2.35} /><Lens x={-2.2} y={0} />
        <mesh position={[-2.6, 3.4, -0.26]} rotation-y={Math.PI}><circleGeometry args={[0.72, 28]} /><meshStandardMaterial color="#f3ead2" roughness={0.4} /></mesh>
        <mesh position={[-2.6, -3.4, -0.26]} rotation-y={Math.PI}><circleGeometry args={[0.66, 28]} /><meshStandardMaterial color="#0a0a0d" roughness={0.2} /></mesh>
      </group>
    </group>
  )
}

/* ── Motion ────────────────────────────────────────────────── */
export type SceneProps = {
  ready: boolean
  /** 0 = resting shot, 1 = the screen fills the viewport */
  zoom: RefObject<number>
  paused: boolean
  reducedMotion: boolean
  screen: ReactNode
  /** show the iPhone, in this colour, instead of the MacBook */
  phone: Titanium | null
  onReady: () => void
}

function Rig({ ready, zoom, reducedMotion, screen, phone }: Omit<SceneProps, 'paused' | 'onReady'>) {
  const body = useRef<THREE.Group>(null)
  const lid = useRef<THREE.Group>(null)
  const look = useRef(new THREE.Vector3(0, 10, 0))
  const v = useMemo(() => Array.from({ length: 6 }, () => new THREE.Vector3()), [])

  useFrame(({ camera, pointer, clock }, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = clock.elapsedTime
    const z = clamp(zoom.current, 0, 1)
    const ease = z * z * (3 - 2 * z)
    const calm = reducedMotion ? 0 : 1 - clamp(z * 4, 0, 1)

    const b = body.current!
    const k = reducedMotion ? 1000 : 4
    b.rotation.x = damp(b.rotation.x, ready ? (Math.cos(t / 9) / 15) * calm : 0, k, dt)
    b.rotation.y = damp(b.rotation.y, ready ? (phone ? -0.34 + Math.sin(t / 3) * 0.2 : Math.sin(t / 9) / 6.5) * calm : phone ? -Math.PI : -0.6, phone ? k * 0.6 : k, dt)
    b.rotation.z = damp(b.rotation.z, ready ? (Math.sin(t / 9) / (phone ? 30 : 15)) * calm : 0, k, dt)
    b.position.y = damp(b.position.y, ready ? Math.sin(t) * 0.55 * calm : -30, k, dt)

    const cam = camera as THREE.PerspectiveCamera
    const tanV = Math.tan(degToRad(cam.fov) / 2)
    const tanH = tanV * cam.aspect
    const [home, homeLook, near, nearLook, dir, up] = v

    home.set(pointer.x * 7 * calm, 16 + pointer.y * 4 * calm, Math.max(80, 25 / tanH))
    homeLook.set(0, 10, 0)
    if (phone) { // about half the height, a little below the middle, under the name
      const d = Math.max(PH / (cam.aspect > 0.52 ? 0.5 : 0.54) / tanV, (PW * 1.5) / tanH) / 2
      home.set(pointer.x * 7 * calm, PHONE_Y + 4 + pointer.y * 4 * calm, d)
      homeLook.y = PHONE_Y + d * tanV * 0.13
    }
    lid.current!.getWorldPosition(nearLook)
    lid.current!.getWorldDirection(dir)
    up.setFromMatrixColumn(lid.current!.matrixWorld, 1).normalize()
    const byH = (phone ? PSCREEN_H : SCREEN_H) / 2 / tanV, byW = (phone ? PSCREEN_W : SCREEN_W) / 2 / tanH
    const dist = phone ? Math.min(byH, byW) : cam.aspect > 1 ? Math.min(byH, byW) * 0.98 : byW * 1.04
    if (!phone) nearLook.addScaledVector(up, 0.12)
    near.copy(nearLook).addScaledVector(dir, dist)

    home.lerp(near, ease)
    homeLook.lerp(nearLook, ease)
    const f = reducedMotion ? 1 : 1 - Math.exp(-(z > 0 ? 9 : 4) * dt)
    cam.position.lerp(home, f)
    look.current.lerp(homeLook, f)
    cam.lookAt(look.current)
  })

  return (
    <group ref={body} position={[0, -30, 0]} rotation={[0, phone ? -Math.PI : -0.6, 0]}>
      {phone ? <Phone screen={screen} screenRef={lid} color={phone} /> : <Laptop screen={screen} screenRef={lid} />}
    </group>
  )
}

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [])
  return null
}

/** Whole, even pixels. Safari rounds the box of a 3D-transformed element, and the scene enlarges that
    fraction of a pixel about 14 times: on iPhones, whose page height is often fractional, the screen slid off its frame. */
function useWholeSize() {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ width: number; height: number }>()
  useLayoutEffect(() => {
    const el = box.current!
    const even = (n: number) => Math.ceil(n / 2) * 2
    const read = () => {
      const r = el.getBoundingClientRect(), width = even(r.width), height = even(r.height)
      setSize((s) => (s?.width === width && s.height === height ? s : { width, height }))
    }
    read()
    const watch = new ResizeObserver(read)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  return [box, size] as const
}

export default function Scene({ paused, onReady, ...rig }: SceneProps) {
  const [hidden, setHidden] = useState(document.hidden)
  const [box, size] = useWholeSize()
  useEffect(() => {
    const f = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [])
  return (
    <div ref={box} style={{ position: 'absolute', inset: 0 }}>{size && <div style={size}><Canvas dpr={[1, 1.5]} camera={{ position: [0, 30, 150], fov: 35, near: 1 }} frameloop={paused || hidden ? 'never' : 'always'}>
      <directionalLight position={[-20, 40, 40]} intensity={1.9} />
      {rig.phone && <directionalLight position={[50, 20, 25]} intensity={2.2} />}
      <Rig key={rig.phone ? 'phone' : 'laptop'} {...rig} />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#26262e']} />
        <Lightformer intensity={3.2} position={[0, 12, 0]} rotation-x={Math.PI / 2} scale={[18, 12, 1]} color="#f4f4ff" />
        <Lightformer intensity={2} position={[-10, 3, 6]} rotation-y={Math.PI / 2.5} scale={[10, 6, 1]} color="#dfe4ff" />
        <Lightformer intensity={1.2} position={[10, 2, 4]} rotation-y={-Math.PI / 2.5} scale={[8, 5, 1]} color="#ffe6da" />
        <Lightformer intensity={0.7} position={[0, 0, 12]} scale={[14, 3, 1]} color="#ffd9d2" />
      </Environment>
      <ContactShadows key={`${rig.ready}${!!rig.phone}`} frames={rig.ready ? 120 : 1} resolution={256} position={[0, rig.phone ? -13 : -4, 0]} opacity={0.45} scale={90} blur={1.8} far={25} />
      <Ready onReady={onReady} />
    </Canvas></div>}</div>
  )
}
