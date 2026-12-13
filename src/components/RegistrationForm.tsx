import { useNavigate } from 'react-router-dom'
import { useState, type FormEvent } from 'react'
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

  const { error } = await supabase.rpc('register_participant', {
    p_name: name,
    p_email: email,
    p_linkedin: linkedin,
    p_branch: branch,
    p_branch_other: branch === OTHER ? otherBranch : '',
    p_share: canShare,
    p_seek: lookingFor,
    p_public: publicProfile,
    p_email_consent: emailConsent,
  })
  console.log('REGISTER ERROR:', error)
  setLoading(false)
  if (error) {
    setError(error.code === '23505' ? 'This email is already registered.' : 'Something went wrong, please try again.')
    return
  }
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

      <input required placeholder="Display name" value={name} onChange={(e) => setName(e.target.value)} />
      <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input required type="url" placeholder="LinkedIn URL" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} />

      <select required value={branch} onChange={(e) => setBranch(e.target.value)}>
        <option value="" disabled>Select your IEEE Student Branch</option>
        {branchOptions.map((b) => (
          <option key={b} value={b}>{b}</option>
        ))}
      </select>

      {branch === OTHER && (
        <input
          required
          placeholder="Write your Student Branch / community"
          value={otherBranch}
          onChange={(e) => setOtherBranch(e.target.value)}
        />
      )}

      <h2>I can share</h2>
      {renderChecklist(canShare, setCanShare)}

      <h2>I'm looking for</h2>
      {renderChecklist(lookingFor, setLookingFor)}

      <label className="consent">
        <input type="checkbox" checked={publicProfile} onChange={(e) => setPublicProfile(e.target.checked)} />
        Show my profile publicly on the galaxy
      </label>
      <label className="consent">
        <input type="checkbox" checked={emailConsent} onChange={(e) => setEmailConsent(e.target.checked)} />
        Send me a post-event email
      </label>

      {error && <p style={{ color: '#fb7185' }}>{error}</p>}
      <button type="submit" disabled={loading}>
       {loading ? 'Creating your star...' : 'Become a star'}
      </button>
    </form>
  )
}