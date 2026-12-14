import { Link } from 'react-router-dom'

export default function Welcome() {
  return (
    <div className="welcome">
      <div className="glow-star" />
      <h1 className="brand-title">Welcome to the Noosphere!</h1>
      <p className="lead">Another mind has joined our universe.</p>

      <div className="welcome-card">
        Look at the big screen: your star is appearing now, and lines will connect you to people who
        share or look for the skills you picked.
      </div>

      <Link to="/galaxy" className="welcome-btn">
        Explore the galaxy
      </Link>

      <p className="welcome-quote">
        “Every mind is a star. Every idea creates a connection. Together, we build the Noosphere.”
      </p>
      <p className="welcome-footer">IEEE ESSTHS Student Branch · TSYP 14</p>
    </div>
  )
}