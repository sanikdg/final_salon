import './Services.css'

const Services = () => {
  const servicesData = [
    {
      id: 1,
      name: 'Hair Styling',
      price: '₹120',
      category: 'hair',
      description: 'Modern hairstyles, haircuts, and styling tailored to your personality and events.'
    },
    {
      id: 2,
      name: 'Bridal Makeup',
      price: '₹500',
      category: 'makeup',
      description: 'Professional bridal makeup designed to make you shine on your special day.'
    },
    {
      id: 3,
      name: 'Hair Coloring',
      price: '₹300',
      category: 'hair',
      description: 'Stylish hair coloring techniques that enhance your look and style.'
    },
    {
      id: 4,
      name: 'Facial Treatments',
      price: '₹150',
      category: 'skin',
      description: 'Relaxing facial treatments that cleanse, hydrate, and rejuvenate your skin.'
    },
    {
      id: 5,
      name: 'Manicure and Pedicure',
      price: '₹200',
      category: 'nails',
      description: 'Professional nail care services for healthy and beautiful hands and feet.'
    },
    {
      id: 6,
      name: 'Skin Care Treatments',
      price: '₹180',
      category: 'skin',
      description: 'Advanced skincare treatments designed to restore and maintain glowing skin.'
    }
  ]

  const groupedServices = servicesData.reduce((acc, service) => {
    if (!acc[service.category]) {
      acc[service.category] = []
    }
    acc[service.category].push(service)
    return acc
  }, {})

  const categoryTitles = {
    hair: 'Hair Services',
    makeup: 'Makeup Services',
    skin: 'Skin Care',
    nails: 'Nails & Pedicure'
  }

  return (
    <div className="services-page">
      <div className="services-hero">
        <div className="container">
          <h1>Our Premium Services</h1>
          <p>Discover our exclusive beauty treatments designed to enhance your natural beauty</p>
        </div>
      </div>

      <div className="container services-container">
        {Object.entries(groupedServices).map(([category, services]) => (
          <section key={category} className="service-category">
            <div className="category-header">
              <h2>{categoryTitles[category]}</h2>
              <div className="category-line"></div>
            </div>

            <div className="services-grid">
              {services.map((service) => (
                <div key={service.id} className="service-card">
                  <div className="service-inner">
                    <div className="service-content">
                      <h3 className="service-name">{service.name}</h3>
                      <p className="service-description">{service.description}</p>
                      <div className="service-footer">
                        <span className="service-price">{service.price}</span>
                        <button className="btn-book">Book Now</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

export default Services
