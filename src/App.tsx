import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import RegistrationForm from './components/RegistrationForm'
import Galaxy from './components/Galaxy'
import Welcome from './components/Welcome'
import Matches from './components/Matches'

// Logo: top-left on most pages, bottom-right on the booth screen, hidden in the participant galaxy
function SbHeader() {
  const { pathname } = useLocation()
  if (pathname === '/explore') return null
  return (
    <header className={pathname === '/galaxy' ? 'sb-header sb-header--galaxy' : 'sb-header'}>
      <img src="/logo_sb_white.png" alt="IEEE ESSTHS Student Branch" />
    </header>
  )
}

// Small menu for participants: switch between the galaxy and their matches
function ParticipantNav() {
  const { pathname } = useLocation()
  if (pathname !== '/explore' && pathname !== '/matches') return null
  return (
    <nav className="pnav">
      <Link to="/explore" className={pathname === '/explore' ? 'active' : ''}>
        Galaxy
      </Link>
      <Link to="/matches" className={pathname === '/matches' ? 'active' : ''}>
        My matches
      </Link>
    </nav>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <SbHeader />
      <ParticipantNav />
      <Routes>
        <Route path="/" element={<RegistrationForm />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/galaxy" element={<Galaxy mode="screen" />} />
        <Route path="/explore" element={<Galaxy mode="me" />} />
        <Route path="/matches" element={<Matches />} />
      </Routes>
    </BrowserRouter>
  )
}