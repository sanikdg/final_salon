import React, { useEffect } from 'react';
import './About.css';

const About = () => {
  // Add a simple intersection observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = document.querySelectorAll('.fade-up');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="premium-about">
      {/* Hero Section */}
      <section className="premium-hero">
        <div className="hero-overlay"></div>
        <div className="hero-content fade-up">
          <h1 className="glowing-text">Sarathe International Parlour</h1>
          <p className="hero-tagline">Redefining Elegance & Grooming</p>
          <div className="hero-divider"></div>
        </div>
      </section>

      {/* Story Section */}
      <section className="premium-story">
        <div className="story-container fade-up">
          <h2 className="section-heading">Our Legacy</h2>
          <p className="story-paragraph">
            Welcome to a sanctuary of style and sophistication. At Sarathhe International Parlour, we believe that beauty is an art form. Our legacy is built on providing an unparalleled grooming experience, blending classic techniques with contemporary flair. Step into luxury and let us craft your signature look.
          </p>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="premium-philosophy fade-up">
        <h2 className="section-heading">The Sarathhe Experience</h2>
        <div className="philosophy-grid">
          <div className="philosophy-card glass-panel">
            <div className="card-icon">✧</div>
            <h3>Master Artisans</h3>
            <p>Our stylists are industry veterans, continuously mastering the latest global trends and timeless classics.</p>
          </div>
          <div className="philosophy-card glass-panel">
            <div className="card-icon">✦</div>
            <h3>Luxury Products</h3>
            <p>We exclusively use premium, salon-grade products designed to nourish, protect, and enhance your natural beauty.</p>
          </div>
          <div className="philosophy-card glass-panel">
            <div className="card-icon">❂</div>
            <h3>Impeccable Hygiene</h3>
            <p>Your well-being is our priority. We maintain pristine environments with rigorous sterilization protocols.</p>
          </div>
          <div className="philosophy-card glass-panel">
            <div className="card-icon">♔</div>
            <h3>Bespoke Care</h3>
            <p>Every client is unique. We provide tailored consultations to ensure outcomes that exceed expectations.</p>
          </div>
        </div>
      </section>

      {/* Visual Break */}
      <section className="premium-visual fade-up">
        <div className="visual-banner">
          <h2 className="visual-text">Where Every Detail Matters</h2>
          <button className="gold-btn">Discover Our Services</button>
        </div>
      </section>
    </div>
  );
};

export default About;
