import { BrowserRouter, Routes, Route } from 'react-router-dom'
import RegistrationForm from './components/RegistrationForm'
import Galaxy from './components/Galaxy'
import Welcome from './components/Welcome'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RegistrationForm />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/galaxy" element={<Galaxy />} />
      </Routes>
    </BrowserRouter>
  )
}