import './SignatureServices.css'

const SignatureServices = () => {
  const services = [
    {
      id: 1,
      title: 'Hair Styling',
      description: 'Transform your look with professional hairstyling designed for every occasion.'
    },
    {
      id: 2,
      title: 'Bridal Makeup',
      description: 'Look radiant on your special day with elegant bridal makeup tailored to your style.'
    },
    {
      id: 3,
      title: 'Facial Treatments',
      description: 'Revitalize your skin with relaxing and rejuvenating facial treatments.'
    },
    {
      id: 4,
      title: 'Skin Care',
      description: 'Personalized skincare solutions that help maintain healthy and glowing skin.'
    }
  ]

  return (
    <section className="signature-services section">
      <div className="container">
        <h2 className="section-title">Our Signature Services</h2>
        <div className="services-grid">
          {services.map((service) => (
            <div key={service.id} className="service-item">
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default SignatureServices
