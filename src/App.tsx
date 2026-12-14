import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import RegistrationForm from './components/RegistrationForm'
import Galaxy from './components/Galaxy'
import Welcome from './components/Welcome'

// The logo header: top-left on most pages, bottom-right on the galaxy screen
function SbHeader() {
  const { pathname } = useLocation()
  return (
    <header className={pathname === '/galaxy' ? 'sb-header sb-header--galaxy' : 'sb-header'}>
      <img src="/logo_sb_white.png" alt="IEEE ESSTHS Student Branch" />
    </header>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <SbHeader />
      <Routes>
        <Route path="/" element={<RegistrationForm />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/galaxy" element={<Galaxy />} />
      </Routes>
    </BrowserRouter>
  )
}