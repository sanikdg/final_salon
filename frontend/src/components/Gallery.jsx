import './Gallery.css'

const Gallery = () => {
  // Placeholder images - replace with actual salon images
  const galleryImages = [
    {
      id: 1,
      url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&auto=format&fit=crop',
      alt: 'Salon Interior 1'
    },
    {
      id: 2,
      url: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a72937?w=600&auto=format&fit=crop',
      alt: 'Salon Interior 2'
    },
    {
      id: 3,
      url: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=600&auto=format&fit=crop',
      alt: 'Hair Styling Service'
    },
    {
      id: 4,
      url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&auto=format&fit=crop',
      alt: 'Beauty Service'
    },
    {
      id: 5,
      url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&auto=format&fit=crop',
      alt: 'Salon Interior 3'
    },
    {
      id: 6,
      url: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=600&auto=format&fit=crop',
      alt: 'Salon Service'
    }
  ]

  return (
    <section className="gallery section">
      <div className="container">
        <h2 className="section-title">Our Salon Gallery</h2>
        <p className="section-subtitle">Experience luxury and elegance in every visit</p>
        <div className="gallery-grid">
          {galleryImages.map((image) => (
            <div key={image.id} className="gallery-item">
              <img src={image.url} alt={image.alt} />
              <div className="gallery-overlay">
                <span className="gallery-text">{image.alt}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Gallery
