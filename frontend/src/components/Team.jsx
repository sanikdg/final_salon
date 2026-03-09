import './Team.css'

const Team = () => {
  const teamMembers = [
    {
      id: 1,
      name: 'Priya Sharma',
      role: 'Senior Hair Stylist',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop'
    },
    {
      id: 2,
      name: 'Anjali Patel',
      role: 'Beautician',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&auto=format&fit=crop'
    },
    {
      id: 3,
      name: 'Meera Singh',
      role: 'Makeup Artist',
      image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop'
    },
    {
      id: 4,
      name: 'Kavita Reddy',
      role: 'Hair Color Specialist',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop'
    }
  ]

  return (
    <section className="team section">
      <div className="container">
        <h2 className="section-title">Our Expert Team</h2>
        <p className="section-subtitle">Meet the professionals who make you beautiful</p>
        <div className="team-grid">
          {teamMembers.map((member) => (
            <div key={member.id} className="team-card">
              <div className="team-image">
                <img src={member.image} alt={member.name} />
              </div>
              <div className="team-info">
                <h3 className="team-name">{member.name}</h3>
                <p className="team-role">{member.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Team
