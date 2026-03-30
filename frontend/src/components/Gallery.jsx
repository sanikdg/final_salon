import { useState } from 'react'
import './Gallery.css'

const Gallery = () => {
  const [selectedImage, setSelectedImage] = useState(null)

  const galleryImages = [
    {
      id: 1,
      url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&auto=format&fit=crop',
      alt: 'Hair Styling'
    },
    {
      id: 2,
      url: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a72937?w=600&auto=format&fit=crop',
      alt: 'Makeup Transformation'
    },
    {
      id: 3,
      url: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=600&auto=format&fit=crop',
      alt: 'Facial Treatment'
    },
    {
      id: 4,
      url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&auto=format&fit=crop',
      alt: 'Salon Interior'
    },
    {
      id: 5,
      url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&auto=format&fit=crop',
      alt: 'Skincare Service'
    },
    {
      id: 6,
      url: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=600&auto=format&fit=crop',
      alt: 'Beauty Treatment'
    }
  ]

  return (
    <section className="gallery section">
      <div className="container">
        <h2 className="section-title">Our Beauty Transformations</h2>
        <p className="section-subtitle">Discover the artistry and elegance of our salon services</p>
        <div className="gallery-grid">
          {galleryImages.map((image) => (
            <div
              key={image.id}
              className="gallery-item"
              onClick={() => setSelectedImage(image)}
            >
              <img src={image.url} alt={image.alt} />
              <div className="gallery-overlay">
                <span className="gallery-text">{image.alt}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedImage && (
        <div className="lightbox" onClick={() => setSelectedImage(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button className="lightbox-close" onClick={() => setSelectedImage(null)}>×</button>
            <img src={selectedImage.url} alt={selectedImage.alt} />
            <p className="lightbox-caption">{selectedImage.alt}</p>
          </div>
        </div>
      )}
    </section>
  )
}

export default Gallery
