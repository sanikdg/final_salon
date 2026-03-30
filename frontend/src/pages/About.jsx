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
          <h1 className="glowing-text">Glamour Beauty Parlour</h1>
          <p className="hero-tagline">Your Destination for Professional Beauty Services</p>
          <div className="hero-divider"></div>
        </div>
      </section>

      {/* Story Section */}
      <section className="premium-story">
        <div className="story-container fade-up">
          <h2 className="section-heading">Our Story</h2>
          <p className="story-paragraph">
            Our beauty salon was founded with a simple goal — to help every client feel confident, beautiful, and relaxed. With years of experience in professional beauty services, our team focuses on delivering high-quality treatments in a welcoming and comfortable environment. We believe beauty is not just about appearance but also about confidence and self-care.
          </p>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="premium-philosophy fade-up">
        <h2 className="section-heading">Our Beauty Experts</h2>
        <div className="philosophy-grid">
          <div className="philosophy-card glass-panel">
            <div className="card-icon">✧</div>
            <h3>Senior Hair Stylist</h3>
            <p>Our talented team of beauty professionals specializes in hairstyling, skincare, and makeup artistry. Each member is dedicated to providing personalized beauty experiences tailored to every client.</p>
          </div>
          <div className="philosophy-card glass-panel">
            <div className="card-icon">✦</div>
            <h3>Professional Makeup Artist</h3>
            <p>Expert in bridal and event makeup with a focus on natural elegance. Each member of our team is dedicated to providing personalized beauty experiences tailored to every client.</p>
          </div>
          <div className="philosophy-card glass-panel">
            <div className="card-icon">❂</div>
            <h3>Skincare Specialist</h3>
            <p>Professional skincare treatments for healthy and radiant skin. Each member of our team is dedicated to providing personalized beauty experiences tailored to every client.</p>
          </div>
          <div className="philosophy-card glass-panel">
            <div className="card-icon">♔</div>
            <h3>Beauty Consultant</h3>
            <p>Personalized beauty consultations to ensure outcomes that exceed expectations. Each member of our team is dedicated to providing personalized beauty experiences tailored to every client.</p>
          </div>
        </div>
      </section>

      {/* Visual Break */}
      <section className="premium-visual fade-up">
        <div className="visual-banner">
          <h2 className="visual-text">Our Vision</h2>
          <p style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '2rem' }}>Our vision is to create a space where beauty, relaxation, and confidence come together to deliver an unforgettable salon experience.</p>
          <button className="gold-btn">Discover Our Services</button>
        </div>
      </section>
    </div>
  );
};

export default About;
