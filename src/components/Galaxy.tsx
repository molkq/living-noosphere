import { useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars, Line } from '@react-three/drei'
import { supabase } from '../lib/supabase'

type StarRow = {
  id: string
  display_name: string
  linkedin_url: string | null
  branch_name: string | null
  color: string | null
}
type LinkRow = { participant_a: string; participant_b: string; type: 'mutual' | 'one_way' | 'shared'; score: number }
type Vec3 = [number, number, number]

const linkColor = { mutual: '#facc15', one_way: '#22d3ee', shared: '#8b8bff' }
const linkOpacity = { mutual: 0.7, one_way: 0.45, shared: 0.2 }

// Same text always gives the same number, so stars never jump around when data refreshes
function hash(text: string): number {
  let h = 0
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}
function rand(seed: number): number {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}
function position(star: StarRow): Vec3 {
  const b = hash(star.branch_name ?? 'none') // the branch decides the cluster center
  const s = hash(star.id) // the star decides its offset inside the cluster
  return [
    (rand(b) - 0.5) * 28 + (rand(s + 3) - 0.5) * 6,
    (rand(b + 1) - 0.5) * 28 + (rand(s + 4) - 0.5) * 6,
    (rand(b + 2) - 0.5) * 28 + (rand(s + 5) - 0.5) * 6,
  ]
}

export default function Galaxy() {
  const [stars, setStars] = useState<StarRow[]>([])
  const [links, setLinks] = useState<LinkRow[]>([])
  const [hovered, setHovered] = useState<StarRow | null>(null)

  useEffect(() => {
    async function load() {
      const [s, c] = await Promise.all([
        supabase.from('public_stars').select('*'),
        supabase.from('connections').select('participant_a, participant_b, type, score'),
      ])
      if (s.data) setStars(s.data as StarRow[])
      if (c.data) setLinks(c.data as LinkRow[])
    }
    load()
    const timer = setInterval(load, 5000) // refresh every 5 seconds (real-time comes later)
    return () => clearInterval(timer)
  }, [])

  const positions = useMemo(() => {
    const map = new Map<string, Vec3>()
    stars.forEach((s) => map.set(s.id, position(s)))
    return map
  }, [stars])

  const branchCount = new Set(stars.map((s) => s.branch_name)).size

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#05030d' }}>
      <div style={{ position: 'absolute', zIndex: 1, top: 16, left: 16, color: 'white' }}>
        <h2 style={{ margin: 0 }}>The Living Noosphere</h2>
        <p style={{ margin: '6px 0' }}>
          {stars.length} minds · {branchCount} communities · {links.length} connections
        </p>
        {hovered && (
          <p style={{ margin: 0, color: hovered.color ?? '#fff' }}>
            {hovered.display_name} {hovered.branch_name ? `· ${hovered.branch_name}` : ''}
          </p>
        )}
      </div>

      <Canvas camera={{ position: [0, 0, 34], fov: 60 }}>
        <Stars radius={100} depth={50} count={3000} factor={4} fade speed={1} />

        {links.map((l) => {
          const a = positions.get(l.participant_a)
          const b = positions.get(l.participant_b)
          if (!a || !b) return null
          return (
            <Line
              key={l.participant_a + l.participant_b}
              points={[a, b]}
              color={linkColor[l.type]}
              transparent
              opacity={linkOpacity[l.type]}
              lineWidth={1}
            />
          )
        })}

        {stars.map((s) => (
          <mesh
            key={s.id}
            position={positions.get(s.id)}
            onPointerOver={() => setHovered(s)}
            onPointerOut={() => setHovered(null)}
          >
            <sphereGeometry args={[0.35, 16, 16]} />
            <meshBasicMaterial color={s.color ?? '#9ca3af'} toneMapped={false} />
          </mesh>
        ))}

        <OrbitControls autoRotate autoRotateSpeed={0.5} enableDamping />
      </Canvas>
    </div>
  )
}