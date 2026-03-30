import './WhyChooseUs.css'

const WhyChooseUs = () => {
  const reasons = [
    {
      id: 1,
      title: 'Professional and Experienced Beauty Experts',
      icon: '👩‍💼'
    },
    {
      id: 2,
      title: 'Premium Beauty Products and Techniques',
      icon: '✨'
    },
    {
      id: 3,
      title: 'Comfortable and Hygienic Salon Environment',
      icon: '🏢'
    },
    {
      id: 4,
      title: 'Personalized Beauty Consultations',
      icon: '💬'
    }
  ]

  return (
    <section className="why-choose-us section">
      <div className="container">
        <h2 className="section-title">Why Clients Love Our Salon</h2>
        <div className="reasons-grid">
          {reasons.map((reason) => (
            <div key={reason.id} className="reason-card">
              <div className="reason-icon">{reason.icon}</div>
              <h3>{reason.title}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default WhyChooseUs
