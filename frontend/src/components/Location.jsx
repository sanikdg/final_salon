import './Location.css'

const Location = () => {
  return (
    <section className="location section">
      <div className="container">
        <h2 className="section-title">Visit Us At Our Salon</h2>
        <p className="section-subtitle">Find us at our convenient location</p>
        <div className="location-content">
          <div className="map-container">
            <iframe
              src="https://www.google.com/maps?q=Amrutdham,+Nashik,+Maharashtra&output=embed"
              width="100%"
              height="350"
              style={{ border: 0, borderRadius: '12px' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Sarathe International Parlour Location"
            ></iframe>
          </div>
          <div className="location-info">
            <h3>Contact Information</h3>
            <div className="info-item">
              <strong>Address:</strong>
              <p>Amrutdham, Nashik<br />Maharashtra, India</p>
            </div>
            <div className="info-item">
              <strong>Phone:</strong>
              <p>+91 98765 43210</p>
            </div>
            <div className="info-item">
              <strong>Email:</strong>
              <p>info@saratheparlour.com</p>
            </div>
            <div className="info-item">
              <strong>Hours:</strong>
              <p>Monday - Saturday: 9:00 AM - 8:00 PM<br />Sunday: 10:00 AM - 6:00 PM</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Location
