import { Link } from 'react-router-dom'
import './Hero.css'

const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-image">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">Luxury Beauty, Perfected for You</h1>
          <p className="hero-subtitle">Discover professional beauty services designed to enhance your natural glow and confidence</p>
          <div className="hero-buttons">
            <Link to="/services">
              <button className="btn btn-primary">Book an Appointment</button>
            </Link>
            <Link to="/services">
              <button className="btn btn-secondary">Explore Our Services</button>
            </Link>
          </div>
        </div>
      </div>
      <div className="scroll-indicator">
        <span>Scroll to explore</span>
        <div className="arrow">↓</div>
      </div>
    </section>
  )
}

export default Hero
