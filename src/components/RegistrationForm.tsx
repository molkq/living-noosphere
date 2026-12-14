import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { interestCatalog } from '../data/interests'
import { supabase } from '../lib/supabase'

const OTHER = 'Other'
const INDEPENDENT = 'Independent (no student branch)'

const branchNames = [
  'ENETCOM', 'ENIT', 'ENIG', 'ESPRIT', 'ENICAR', 'SUPCOM', 'ENSI', 'ISIMS',
  'FSS', 'ISIGIS', 'EPT', 'POLYTECH SFAX', 'ISIMM', 'ENIM', 'ENSIT', 'ULT',
  'POLYTECH SOUSSE', 'ISET RADES', 'ISET BIZERTE', 'ISET DJERBA', 'ISET KAIROUAN',
  'ISET KEF', 'ISET NABEUL', 'EPI SOUSSE', 'ENIB', 'ENISO', 'ENSTAB', 'ESPITA',
  'ESSTHS', 'ESPIN', 'FST', 'FSB', 'IIT', 'ISI', 'ISSTAM', 'ISTIC', 'ISIMA',
  'ISSATSO', 'ISIMG', 'MSE', 'ISETCOM', 'SMU', 'TEK-UP', 'SESAME',
  'POLYTECH MONASTIR', 'CENTRALE', 'INSAT', 'ISGIS', 'FSG', 'ISTMT', 'ENIS',
  'TBS', 'MUST UNIVERSITY', 'INAT', 'ISET ZAGHOUAN', 'ISAAS', 'ITEAM', 'HORIZON',
  'ISET SOUSSE', 'ISITCOM',
].sort((a, b) => a.localeCompare(b))

const branchOptions = [...branchNames, INDEPENDENT, OTHER]

function toggle(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
}

export default function RegistrationForm() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [linkedin, setLinkedin] = useState('')
  const [branch, setBranch] = useState('')
  const [otherBranch, setOtherBranch] = useState('')
  const [canShare, setCanShare] = useState<string[]>([])
  const [lookingFor, setLookingFor] = useState<string[]>([])
  const [publicProfile, setPublicProfile] = useState(false)
  const [emailConsent, setEmailConsent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

const { data, error } = await supabase.rpc('register_participant', {      p_name: name,
      p_email: email,
      p_linkedin: linkedin,
      p_branch: branch,
      p_branch_other: branch === OTHER ? otherBranch : '',
      p_share: canShare,
      p_seek: lookingFor,
      p_public: publicProfile,
      p_email_consent: emailConsent,
    })

    setLoading(false)
    if (error) {
      if (error.code === '23505') setError('This email is already registered.')
      else if (error.code === 'P0001') setError(error.message)
      else setError('Something went wrong, please try again.')
      return
    }
    try { if (data) localStorage.setItem('noosphere_me', String(data)) } catch { /* ignore */ }
    navigate('/welcome')
  }

  function renderChecklist(selected: string[], setSelected: (v: string[]) => void) {
    return interestCatalog.map((cat) => (
      <fieldset key={cat.title}>
        <legend>{cat.title}</legend>
        {cat.interests.map((i) => (
          <label key={i.id} className="chip">
            <input
              type="checkbox"
              checked={selected.includes(i.id)}
              onChange={() => setSelected(toggle(selected, i.id))}
            />
            {i.label}
          </label>
        ))}
      </fieldset>
    ))
  }

  return (
    <form className="register" onSubmit={handleSubmit}>
      <h1>Join the Noosphere</h1>

      <input required maxLength={80} placeholder="Display name" value={name} onChange={(e) => setName(e.target.value)} />
      <input required type="email" maxLength={254} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input required type="url" maxLength={300} placeholder="LinkedIn URL (https://...)" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} />

      <select required value={branch} onChange={(e) => setBranch(e.target.value)}>
        <option value="" disabled>Select your IEEE Student Branch</option>
        {branchOptions.map((b) => (
          <option key={b} value={b}>{b}</option>
        ))}
      </select>

      {branch === OTHER && (
        <input
          required
          maxLength={80}
          placeholder="Write your Student Branch / community"
          value={otherBranch}
          onChange={(e) => setOtherBranch(e.target.value)}
        />
      )}

      <h2>I can share</h2>
      {renderChecklist(canShare, setCanShare)}

      <h2>I'm looking for</h2>
      {renderChecklist(lookingFor, setLookingFor)}

      <p style={{ margin: '8px 0 0', fontSize: '0.9rem', opacity: 0.85 }}>
        <strong>What will others see?</strong> If you tick the first box, your name, branch, LinkedIn link
        and selected interests appear on the galaxy. If you don't, you appear as an anonymous star.
        Your email is never shown publicly.
      </p>

      <label className="consent">
        <input type="checkbox" checked={publicProfile} onChange={(e) => setPublicProfile(e.target.checked)} />
        Show my profile publicly on the galaxy
      </label>
      <label className="consent">
        <input type="checkbox" checked={emailConsent} onChange={(e) => setEmailConsent(e.target.checked)} />
        Send me one email after the event
      </label>

      {error && <p style={{ color: '#fb7185', margin: 0 }}>{error}</p>}
      <button type="submit" disabled={loading}>
        {loading ? 'Creating your star...' : 'Become a star'}
      </button>
    </form>
  )
}