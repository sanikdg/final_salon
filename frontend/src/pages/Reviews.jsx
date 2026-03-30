import { useState } from 'react'
import './Reviews.css'

const Reviews = () => {
  const [formData, setFormData] = useState({
    customerName: '',
    rating: 5,
    comment: ''
  })
  const [submitStatus, setSubmitStatus] = useState({ type: '', message: '' })

  const testimonials = [
    {
      id: 1,
      name: 'Priya Sharma',
      rating: 5,
      text: 'The facial treatment was incredibly relaxing and my skin feels amazing.'
    },
    {
      id: 2,
      name: 'Neha Verma',
      rating: 5,
      text: 'The hairstylist did an amazing job. I absolutely loved my new look.'
    },
    {
      id: 3,
      name: 'Anjali Mehta',
      rating: 5,
      text: 'Professional service and very friendly staff. Highly recommended.'
    },
    {
      id: 4,
      name: 'Riya Kapoor',
      rating: 5,
      text: 'Best bridal makeup experience. I felt confident and beautiful.'
    }
  ]

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleRatingChange = (rating) => {
    setFormData({ ...formData, rating })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitStatus({ type: 'success', message: 'Thank you for your feedback!' })
    setFormData({ customerName: '', rating: 5, comment: '' })
    setTimeout(() => setSubmitStatus({ type: '', message: '' }), 3000)
  }

  const renderStars = (rating, interactive = false) => {
    return (
      <div className={`stars ${interactive ? 'interactive' : ''}`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={star <= rating ? 'star filled' : 'star'}
            onClick={() => interactive && handleRatingChange(star)}
          >
            ★
          </span>
        ))}
      </div>
    )
  }

  return (
    <div className="reviews-page">
      <div className="reviews-hero">
        <div className="container">
          <h1>Customer Reviews</h1>
          <p>Read what our satisfied clients have to say about their experience</p>
        </div>
      </div>

      <div className="container reviews-container">
        <div className="testimonials-section">
          <h2 className="section-title">What Our Clients Say</h2>
          <div className="testimonials-grid">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="testimonial-card">
                <div className="testimonial-header">
                  <h3 className="testimonial-name">{testimonial.name}</h3>
                  {renderStars(testimonial.rating)}
                </div>
                <p className="testimonial-text">"{testimonial.text}"</p>
              </div>
            ))}
          </div>
        </div>

        <div className="review-form-section">
          <h2 className="section-title">Share Your Experience</h2>
          <form onSubmit={handleSubmit} className="review-form">
            <div className="form-group">
              <label htmlFor="customerName">Your Name</label>
              <input
                type="text"
                id="customerName"
                name="customerName"
                value={formData.customerName}
                onChange={handleInputChange}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="form-group">
              <label>Your Rating</label>
              {renderStars(formData.rating, true)}
            </div>

            <div className="form-group">
              <label htmlFor="comment">Your Review</label>
              <textarea
                id="comment"
                name="comment"
                value={formData.comment}
                onChange={handleInputChange}
                placeholder="Tell us about your experience..."
                rows="5"
                required
              ></textarea>
            </div>

            {submitStatus.message && (
              <div className={`alert alert-${submitStatus.type}`}>
                {submitStatus.message}
              </div>
            )}

            <button type="submit" className="btn-submit">
              Submit Review
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Reviews
