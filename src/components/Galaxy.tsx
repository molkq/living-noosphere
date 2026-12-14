import { useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars, Line } from '@react-three/drei'
import { QRCodeSVG } from 'qrcode.react'
import { supabase } from '../lib/supabase'

type StarRow = {
  id: string
  display_name: string
  linkedin_url: string | null
  branch_name: string | null
  color: string | null
  created_at: string
}
type LinkRow = {
  participant_a: string
  participant_b: string
  type: 'mutual' | 'one_way' | 'shared'
  score: number
}
type InterestRow = {
  participant_id: string
  interest_id: string
  kind: 'share' | 'seek'
  label: string
}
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
function getMe(): string | null {
  try {
    return localStorage.getItem('noosphere_me')
  } catch {
    return null
  }
}

export default function Galaxy({ mode }: { mode: 'screen' | 'me' }) {
  const [stars, setStars] = useState<StarRow[]>([])
  const [links, setLinks] = useState<LinkRow[]>([])
  const [interests, setInterests] = useState<InterestRow[]>([])
  const [hovered, setHovered] = useState<StarRow | null>(null)
  const [selected, setSelected] = useState<StarRow | null>(null)
  const me = mode === 'me' ? getMe() : null

  useEffect(() => {
    async function load() {
      const [s, c, i] = await Promise.all([
        supabase.from('public_stars').select('*'),
        supabase.from('connections').select('participant_a, participant_b, type, score'),
        supabase.from('public_star_interests').select('*'),
      ])
      // Only replace the data when the request worked, so a network blip never empties the screen
      if (s.data) setStars(s.data as StarRow[])
      if (c.data) setLinks(c.data as LinkRow[])
      if (i.data) setInterests(i.data as InterestRow[])
    }
    load()
    const timer = setInterval(load, 5000) // refresh every 5 seconds
    return () => clearInterval(timer)
  }, [])

  const positions = useMemo(() => {
    const map = new Map<string, Vec3>()
    stars.forEach((s) => map.set(s.id, position(s)))
    return map
  }, [stars])

  const branchCount = new Set(stars.map((s) => s.branch_name)).size
  const lastHour = stars.filter((s) => Date.now() - new Date(s.created_at).getTime() < 3600000).length
  const joinUrl = window.location.origin + '/'
  const myStarVisible = !!me && stars.some((s) => s.id === me)

  // Data for the profile panel of the selected star
  const mine = selected ? interests.filter((i) => i.participant_id === selected.id) : []
  const sharing = mine.filter((i) => i.kind === 'share').map((i) => i.label)
  const seeking = mine.filter((i) => i.kind === 'seek').map((i) => i.label)
  const suggestions = selected
    ? links
        .filter((l) => l.participant_a === selected.id || l.participant_b === selected.id)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((l) => ({
          link: l,
          star: stars.find(
            (s) => s.id === (l.participant_a === selected.id ? l.participant_b : l.participant_a),
          ),
        }))
    : []
  // Only allow real web links (blocks "javascript:..." tricks)
  const safeLinkedin = !!selected?.linkedin_url && /^https?:\/\//i.test(selected.linkedin_url)

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#05030d' }}>
      <div style={{ position: 'absolute', zIndex: 1, top: 16, left: 16, color: 'white' }}>
        <h2 className="brand-title" style={{ margin: 0, fontSize: '2rem' }}>
          Living the Noosphere
        </h2>
        <p style={{ margin: '6px 0' }}>
          {`${stars.length} mind${stars.length === 1 ? '' : 's'} · ${branchCount} student branch${branchCount === 1 ? '' : 'es'} · ${links.length} connection${links.length === 1 ? '' : 's'}`}
        </p>
        <p style={{ margin: '0 0 6px', opacity: 0.8 }}>{lastHour} joined in the last hour</p>
        {myStarVisible && (
          <p style={{ margin: '0 0 6px', color: '#fde68a' }}>✨ Your star is the one with the halo</p>
        )}
        {hovered && (
          <p style={{ margin: 0, color: hovered.color ?? '#fff' }}>
            {hovered.display_name} {hovered.branch_name ? `· ${hovered.branch_name}` : ''}
          </p>
        )}
      </div>

      {mode === 'screen' && (
        <div
          style={{
            position: 'absolute',
            zIndex: 1,
            bottom: 16,
            left: 16,
            color: 'white',
            textAlign: 'center',
          }}
        >
          <div style={{ background: 'white', padding: 8, borderRadius: 12, display: 'inline-block' }}>
            <QRCodeSVG value={joinUrl} size={130} fgColor="#05030d" bgColor="#ffffff" />
          </div>
          <p style={{ margin: '6px 0 0', fontWeight: 600 }}>Scan to become a star</p>
        </div>
      )}

      {selected && (
        <div
          style={{
            position: 'absolute',
            zIndex: 2,
            top: 16,
            right: 16,
            width: 300,
            maxWidth: 'calc(100vw - 32px)',
            padding: 16,
            borderRadius: 16,
            background: '#120a2ae6',
            color: 'white',
            border: '1px solid #ffffff33',
          }}
        >
          <button onClick={() => setSelected(null)} style={{ float: 'right' }}>
            ✕
          </button>
          <h3 style={{ margin: 0, color: selected.color ?? '#fff' }}>{selected.display_name}</h3>
          <p style={{ margin: '4px 0' }}>{selected.branch_name}</p>

          {safeLinkedin && (
            <a href={selected.linkedin_url!} target="_blank" rel="noreferrer" style={{ color: '#22d3ee' }}>
              LinkedIn
            </a>
          )}

          <h4 style={{ marginBottom: 4 }}>I can share</h4>
          <p style={{ margin: 0 }}>{sharing.join(', ') || '—'}</p>
          <h4 style={{ marginBottom: 4 }}>Looking for</h4>
          <p style={{ margin: 0 }}>{seeking.join(', ') || '—'}</p>

          <h4 style={{ marginBottom: 4 }}>Suggested connections</h4>
          {suggestions.length === 0 && <p style={{ margin: 0 }}>—</p>}
          {suggestions.map(({ link, star }) => (
            <p key={link.participant_a + link.participant_b} style={{ margin: '2px 0' }}>
              {star?.display_name ?? 'Anonymous star'} · {link.type.replace('_', '-')}
            </p>
          ))}
        </div>
      )}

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

        {stars.map((s) => {
          const isMe = s.id === me
          return (
            <group key={s.id}>
              <mesh
                position={positions.get(s.id)}
                onPointerOver={() => setHovered(s)}
                onPointerOut={() => setHovered(null)}
                onClick={() => setSelected(s)}
              >
                <sphereGeometry args={[isMe ? 0.6 : 0.35, 16, 16]} />
                <meshBasicMaterial color={s.color ?? '#9ca3af'} toneMapped={false} />
              </mesh>
              {isMe && (
                <mesh position={positions.get(s.id)}>
                  <sphereGeometry args={[1.2, 24, 24]} />
                  <meshBasicMaterial color="#ffffff" transparent opacity={0.18} depthWrite={false} />
                </mesh>
              )}
            </group>
          )
        })}

        <OrbitControls autoRotate={!selected} autoRotateSpeed={0.5} enableDamping />
      </Canvas>
    </div>
  )
}