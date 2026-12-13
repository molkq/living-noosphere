import { Link } from 'react-router-dom'

export default function Welcome() {
  return (
    <div className="register" style={{ textAlign: 'center', paddingTop: 80 }}>
      <h1>Welcome to the Noosphere!</h1>
      <p>Another mind has joined our universe.</p>
      <p>Look at the big screen: your star is appearing now.</p>
      <Link to="/galaxy" style={{ color: '#22d3ee' }}>
        Explore the galaxy
      </Link>
      <p style={{ opacity: 0.7, marginTop: 40 }}>
        “Every mind is a star. Every idea creates a connection. Together, we build the Noosphere.”
      </p>
    </div>
  )
}