import './Services.css'

const Services = () => {
  // Salon services data with categories
  const servicesData = [
    // Hair Services
    {
      id: 1,
      name: 'Haircut',
      price: '₹120',
      category: 'hair',
      icon: '✂️',
      description: 'Professional haircut and styling'
    },
    {
      id: 2,
      name: 'Hair Wash',
      price: '₹80',
      category: 'hair',
      icon: '🚿',
      description: 'Deep cleansing and conditioning'
    },
    
    // Skin Services
    {
      id: 3,
      name: 'Facial',
      price: 'Starts from ₹150',
      category: 'skin',
      icon: '💆',
      description: 'Gold, Diamond, Fruit, Insta, Oxy facials available'
    },
    {
      id: 4,
      name: 'Botox',
      price: '₹800',
      category: 'skin',
      icon: '💉',
      description: 'Anti-aging treatments'
    },
    {
      id: 5,
      name: 'Nanoplastia',
      price: '₹600',
      category: 'skin',
      icon: '✨',
      description: 'Non-surgical facial rejuvenation'
    },
    {
      id: 6,
      name: 'Smoothening',
      price: '₹500',
      category: 'skin',
      icon: '🌟',
      description: 'Skin smoothening treatments'
    },
    
    // Waxing Services
    {
      id: 7,
      name: 'Hand Wax',
      price: '₹100',
      category: 'waxing',
      icon: '🤚',
      description: 'Professional hand waxing'
    },
    {
      id: 8,
      name: 'Underarms Wax',
      price: '₹150',
      category: 'waxing',
      icon: '🦾',
      description: 'Underarm waxing services'
    },
    {
      id: 9,
      name: 'Leg Wax',
      price: '₹200',
      category: 'waxing',
      icon: '🦵',
      description: 'Full leg waxing'
    },
    {
      id: 10,
      name: 'Eyebrows',
      price: '₹60',
      category: 'waxing',
      icon: '👁',
      description: 'Eyebrow shaping and waxing'
    },
    
    // Body Services
    {
      id: 11,
      name: 'Massage',
      price: '₹300',
      category: 'body',
      icon: '💆',
      description: 'Relaxing body massage'
    },
    {
      id: 12,
      name: 'Body Services',
      price: 'Starts from ₹400',
      category: 'body',
      icon: '🧖',
      description: 'Complete body treatments'
    },
    
    // Additional Services
    {
      id: 13,
      name: 'Pedicure',
      price: '₹180',
      category: 'additional',
      icon: '🦶',
      description: 'Foot care and pedicure'
    },
    {
      id: 14,
      name: 'Shaving',
      price: '₹80',
      category: 'additional',
      icon: '🪒',
      description: 'Traditional and modern shaving'
    },
    {
      id: 15,
      name: 'Bleach',
      price: '₹150',
      category: 'additional',
      icon: '🧴',
      description: 'Hair bleaching services'
    }
  ]

  // Group services by category
  const groupedServices = servicesData.reduce((acc, service) => {
    if (!acc[service.category]) {
      acc[service.category] = []
    }
    acc[service.category].push(service)
    return acc
  }, {})

  const categoryTitles = {
    hair: 'Hair Services',
    skin: 'Skin Services', 
    waxing: 'Waxing Services',
    body: 'Body Services',
    additional: 'Additional Services'
  }

  const categoryColors = {
    hair: '#d4a574',
    skin: '#e91e63',
    waxing: '#ff9800',
    body: '#9c27b0',
    additional: '#607d8b'
  }

  return (
    <div className="services-page">
      <div className="container">
        <div className="page-header">
          <h1>Our Services</h1>
          <p>Discover our premium salon services designed to enhance your beauty and wellness</p>
        </div>

        <div className="services-content">
          {Object.entries(groupedServices).map(([category, services]) => (
            <div key={category} className="service-category">
              <div className="category-header" style={{ backgroundColor: categoryColors[category] }}>
                <h2>{categoryTitles[category]}</h2>
              </div>
              
              <div className="services-grid">
                {services.map((service) => (
                  <div key={service.id} className="service-card">
                    <div className="service-icon">
                      {service.icon}
                    </div>
                    
                    <div className="service-content">
                      <h3 className="service-name">{service.name}</h3>
                      <p className="service-description">{service.description}</p>
                      <div className="service-price">{service.price}</div>
                    </div>
                    
                    <div className="service-overlay">
                      <div className="overlay-content">
                        <span>Professional Service</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Services
