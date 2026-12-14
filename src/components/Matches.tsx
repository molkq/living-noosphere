import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

type Match = {
  other_id: string
  display_name: string
  linkedin_url: string | null
  branch_name: string | null
  color: string | null
  type: 'mutual' | 'one_way' | 'shared'
  score: number
  they_offer: string[]
  they_seek: string[]
  in_common: string[]
}

function getMe(): string | null {
  try {
    return localStorage.getItem('noosphere_me')
  } catch {
    return null
  }
}

const groups: { type: Match['type']; title: string }[] = [
  { type: 'mutual', title: 'Mutual exchange: you can help each other' },
  { type: 'one_way', title: 'One-way: one of you can help the other' },
  { type: 'shared', title: 'Shared interests' },
]

export default function Matches() {
  const me = getMe()
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(!!me)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!me) return
    async function load() {
      const { data, error } = await supabase.rpc('my_matches', { p_me: me })
      if (error) setError('Could not load your matches. Please try again.')
      else setMatches((data ?? []) as Match[])
      setLoading(false)
    }
    load()
    const timer = setInterval(load, 8000) // new participants show up automatically
    return () => clearInterval(timer)
  }, [me])

  if (!me) {
    return (
      <div className="matches">
        <h1 className="brand-title">My matches</h1>
        <p>We could not find your registration on this device.</p>
        <Link to="/" style={{ color: '#22d3ee' }}>
          Register to become a star
        </Link>
      </div>
    )
  }

  return (
    <div className="matches">
      <h1 className="brand-title">My matches</h1>
      <p style={{ margin: 0, opacity: 0.85 }}>
        People who can help you, or who care about the same things. These are suggestions to start a
        conversation, not guarantees.
      </p>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: '#fb7185' }}>{error}</p>}
      {!loading && !error && matches.length === 0 && (
        <p>No matches yet. More people are joining the Noosphere, so check again soon.</p>
      )}

      {groups.map((g) => {
        const list = matches.filter((m) => m.type === g.type)
        if (list.length === 0) return null
        return (
          <div key={g.type} className="match-group">
            <h2>
              {g.title} ({list.length})
            </h2>
            {list.map((m) => {
              const safeLinkedin = !!m.linkedin_url && /^https?:\/\//i.test(m.linkedin_url)
              return (
                <div key={m.other_id} className="match-card">
                  <h3>
                    <span className="dot" style={{ background: m.color ?? '#9ca3af' }} />
                    {m.display_name}
                  </h3>
                  <p>{m.branch_name}</p>
                  {m.they_offer.length > 0 && (
                    <p>
                      <strong>Can share what you look for:</strong> {m.they_offer.join(', ')}
                    </p>
                  )}
                  {m.they_seek.length > 0 && (
                    <p>
                      <strong>Looks for what you can share:</strong> {m.they_seek.join(', ')}
                    </p>
                  )}
                  {m.in_common.length > 0 && (
                    <p>
                      <strong>In common:</strong> {m.in_common.join(', ')}
                    </p>
                  )}
                  {m.display_name === 'Anonymous star' && (
                    <p style={{ opacity: 0.7 }}>This participant keeps their profile private.</p>
                  )}
                  {safeLinkedin && (
                    <p>
                      <a href={m.linkedin_url!} target="_blank" rel="noreferrer">
                        Open LinkedIn
                      </a>
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}